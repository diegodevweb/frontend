import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { MonthlyReportView } from "@/components/reports/monthly-report-view";
import { fetchMonthlyReport } from "@/lib/api";
import { mockProfiles } from "@/lib/mock-data";
import { getInitials, roleQuery, resolveRole } from "@/lib/session";

function getDefaultRange() {
  const startDate = new Date();
  startDate.setUTCDate(1);
  startDate.setUTCHours(0, 0, 0, 0);

  const endDate = new Date();
  endDate.setUTCHours(23, 59, 59, 999);

  return {
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  };
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; startDate?: string; endDate?: string }>;
}) {
  const { role, startDate: rawStartDate, endDate: rawEndDate } = await searchParams;
  const activeRole = resolveRole(role);

  if (activeRole === "CLIENT") {
    redirect(`/dashboard/incidents${roleQuery(activeRole)}`);
  }

  const defaultRange = getDefaultRange();
  const startDate = rawStartDate ?? defaultRange.startDate;
  const endDate = rawEndDate ?? defaultRange.endDate;

  const report = await fetchMonthlyReport(
    `${startDate}T00:00:00.000Z`,
    `${endDate}T23:59:59.999Z`,
  );

  return (
    <div>
      <Topbar
        title="Relatórios"
        subtitle="Consolidado mensal com incidentes atendidos, criticidade, SLA, ações e indicadores técnicos."
        userInitials={getInitials(mockProfiles[activeRole].fullName)}
      />

      <div className="p-6">
        <MonthlyReportView report={report} />
      </div>
    </div>
  );
}
