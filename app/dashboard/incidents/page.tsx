import Link from "next/link";
import { Topbar } from "@/components/dashboard/topbar";
import { IncidentList } from "@/components/incidents/incident-list";
import {
  incidentFilterLabel,
  incidentSourceLabel,
  incidentStatusLabel,
} from "@/lib/labels";
import { mockIncidents, mockProfiles } from "@/lib/mock-data";
import { fetchIncidents } from "@/lib/api";
import { getInitials, roleQuery, resolveRole } from "@/lib/session";
import type { IncidentFilter } from "@/lib/types";

const filterOrder: IncidentFilter[] = [
  "ALL",
  "WEBHOOK",
  "DASHBOARD",
  "PRODUCTION",
];

function resolveFilter(value?: string): IncidentFilter {
  if (value === "WEBHOOK" || value === "DASHBOARD" || value === "PRODUCTION") {
    return value;
  }

  return "ALL";
}

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; role?: string }>;
}) {
  const { filter, role, q, status, source, client } =
    (await searchParams) as {
      filter?: string;
      role?: string;
      q?: string;
      status?: string;
      source?: string;
      client?: string;
    };
  const activeFilter = resolveFilter(filter);
  const activeRole = resolveRole(role);
  const activeProfile = mockProfiles[activeRole];
  const apiQuery =
    activeRole === "CLIENT"
      ? {
          clientId: activeProfile.id,
          source: "DASHBOARD",
        }
      : {
          q,
          status,
          source:
            activeFilter === "WEBHOOK"
              ? "WEBHOOK"
              : activeFilter === "DASHBOARD"
                ? "DASHBOARD"
                : source,
          environment: activeFilter === "PRODUCTION" ? "production" : undefined,
          client,
        };

  let fetchedIncidents = mockIncidents;
  try {
    fetchedIncidents = await fetchIncidents(apiQuery);
  } catch {
    fetchedIncidents =
      activeRole === "CLIENT"
        ? mockIncidents.filter(
            (incident) =>
              incident.source === "DASHBOARD" &&
              incident.clientName === activeProfile.companyName,
          )
        : mockIncidents;
  }

  const filteredIncidents = fetchedIncidents;
  const summaryCards =
    activeRole === "CLIENT"
      ? [
          { label: "Meus tickets", value: filteredIncidents.length },
          {
            label: "Em aberto",
            value: filteredIncidents.filter((incident) => incident.status === "OPEN").length,
          },
          {
            label: "Em andamento",
            value: filteredIncidents.filter((incident) => incident.status === "IN_PROGRESS").length,
          },
          {
            label: "Resolvidos",
            value: filteredIncidents.filter((incident) => incident.status === "RESOLVED").length,
          },
        ]
      : [
          { label: "Total", value: filteredIncidents.length },
          {
            label: "Abertos",
            value: filteredIncidents.filter((incident) => incident.status === "OPEN").length,
          },
          {
            label: "Críticos",
            value: filteredIncidents.filter((incident) => incident.priority === "CRITICAL").length,
          },
          {
            label: "Webhook",
            value: filteredIncidents.filter((incident) => incident.source === "WEBHOOK").length,
          },
        ];

  return (
    <div>
      <Topbar
        title={activeRole === "CLIENT" ? "Meus tickets" : "Incidentes"}
        subtitle={
          activeRole === "CLIENT"
            ? "Acompanhe seus tickets e atualizações."
            : "Leitura consolidada de eventos operacionais e erros capturados na integração."
        }
        userInitials={getInitials(activeProfile.fullName)}
      />

      <div className="space-y-6 p-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="app-surface app-stat-card rounded-3xl border p-5"
            >
              <p className="text-sm text-base-content/60">{card.label}</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight">
                {card.value}
              </p>
            </div>
          ))}
        </section>

        {activeRole === "ADMIN" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-3">
              {filterOrder.map((item) => {
                const isActive = item === activeFilter;
                const params = new URLSearchParams();
                params.set("role", activeRole);
                if (item !== "ALL") params.set("filter", item);
                if (q) params.set("q", q);
                if (status) params.set("status", status);
                if (source) params.set("source", source);
                if (client) params.set("client", client);

                return (
                  <Link
                    key={item}
                    href={`/dashboard/incidents?${params.toString()}`}
                    className={`btn btn-sm ${isActive ? "btn-primary" : "btn-ghost"}`}
                  >
                    {incidentFilterLabel[item]}
                  </Link>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="flex justify-end">
            <Link
              href={`/dashboard/incidents/new${roleQuery(activeRole)}`}
              className="btn btn-primary btn-sm"
            >
              Abrir novo ticket
            </Link>
          </div>
        )}

        <IncidentList incidents={filteredIncidents} role={activeRole} />
      </div>
    </div>
  );
}
