import { redirect } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { MonthlyReportView } from "@/components/reports/monthly-report-view";
import { fetchMonthlyReport } from "@/lib/api";
import { mockProfiles, monthlyReport, slaRules } from "@/lib/mock-data";
import { getInitials, roleQuery, resolveRole } from "@/lib/session";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const activeRole = resolveRole(role);

  if (activeRole === "CLIENT") {
    redirect(`/dashboard/incidents${roleQuery(activeRole)}`);
  }

  const startDate = new Date();
  startDate.setUTCDate(1);
  const endDate = new Date();
  const report = await fetchMonthlyReport(
    startDate.toISOString(),
    endDate.toISOString(),
  ).catch(() => monthlyReport);

  return (
    <div>
      <Topbar
        title="Relatórios"
        subtitle="Consolidado mensal com incidentes atendidos, criticidade, SLA, ações e indicadores técnicos."
        userInitials={getInitials(mockProfiles[activeRole].fullName)}
      />

      <div className="p-6">
        <MonthlyReportView report={report} slaRules={slaRules} />
      </div>
    </div>
  );
}
