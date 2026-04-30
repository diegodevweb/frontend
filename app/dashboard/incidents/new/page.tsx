import { Topbar } from "@/components/dashboard/topbar";
import { NewIncidentForm } from "@/components/incidents/new-incident-form";
import { mockProfiles } from "@/lib/mock-data";
import { getInitials, resolveRole } from "@/lib/session";

export default async function NewIncidentPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const activeRole = resolveRole(role);
  const isClient = activeRole === "CLIENT";

  return (
    <div>
      <Topbar
        title="Novo ticket"
        subtitle={
          isClient
            ? "Fluxo manual para o cliente abrir um caso com contexto e evidências."
            : "Abertura manual de incidente para atendimento assistido e registro operacional."
        }
        userInitials={getInitials(mockProfiles[activeRole].fullName)}
      />

      <div className="p-6">
        <NewIncidentForm />
      </div>
    </div>
  );
}
