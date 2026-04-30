import Link from "next/link";
import { notFound } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { IncidentDetails } from "@/components/incidents/incident-details";
import { IncidentManagementPanel } from "@/components/incidents/incident-management-panel";
import { IncidentTimeline } from "@/components/incidents/incident-timeline";
import { fetchIncident } from "@/lib/api";
import { mockIncidents, mockProfiles } from "@/lib/mock-data";
import { getInitials, resolveRole, roleQuery } from "@/lib/session";

export default async function IncidentDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const { id } = await params;
  const { role } = await searchParams;
  const activeRole = resolveRole(role);
  const activeProfile = mockProfiles[activeRole];
  const fallbackIncident = mockIncidents.find((item) => item.id === Number(id));
  const incident = await fetchIncident(Number(id)).catch(() => fallbackIncident);

  if (
    !incident ||
    (activeRole === "CLIENT" &&
      (incident.source !== "DASHBOARD" ||
        incident.clientName !== mockProfiles.CLIENT.companyName))
  ) {
    notFound();
  }

  return (
    <div>
      <Topbar
        title={`Incidente #${incident.id}`}
        subtitle="Visão detalhada com dados operacionais, logs e anexos relacionados."
        userInitials={getInitials(activeProfile.fullName)}
      />

      <div className="space-y-6 p-6">
        <Link
          href={`/dashboard/incidents${roleQuery(activeRole)}`}
          className="btn btn-sm btn-ghost w-fit"
        >
          Voltar
        </Link>

        <IncidentDetails incident={incident} role={activeRole} />

        <IncidentTimeline incident={incident} />

        <div className="grid gap-6">
          <IncidentManagementPanel incident={incident} role={activeRole} />
        </div>

        <aside className="app-surface card border">
          <div className="card-body">
            <h3 className="text-lg font-semibold">Prints e anexos</h3>
            <p className="text-sm text-base-content/60">
              Evidências gerais e anexos cadastrados para o chamado.
            </p>

            {incident.attachments.length ? (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {incident.attachments.map((attachment) => (
                  <a
                    key={attachment.id}
                    href={attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="app-surface-muted rounded-2xl border p-4"
                  >
                    <p className="font-medium">{attachment.filename}</p>
                    <p className="mt-1 text-sm text-base-content/60">
                      {attachment.mimeType}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <div className="app-surface-muted mt-4 rounded-2xl border border-dashed p-5 text-sm text-base-content/60">
                Nenhum arquivo anexado.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
