"use client";

import { useState } from "react";
import { incidentPriorityLabel, incidentSourceLabel } from "@/lib/labels";
import { reportExecutionStatusLabel } from "@/lib/labels";
import type { MonthlyReport, SlaRule } from "@/lib/types";
import type { ReportExecutionStatus } from "@/lib/types";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export function MonthlyReportView({
  report,
  slaRules,
}: {
  report: MonthlyReport;
  slaRules: SlaRule[];
}) {
  const initialDate = new Date(report.generatedAt).toISOString().slice(0, 10);
  const [periodStart, setPeriodStart] = useState(
    report.entries[report.entries.length - 1]?.date.split("/").reverse().join("-") ??
      initialDate,
  );
  const [periodEnd, setPeriodEnd] = useState(initialDate);
  const [indicatorStatuses, setIndicatorStatuses] = useState(
    Object.fromEntries(
      report.technicalIndicators.map((indicator) => [indicator.label, indicator.status]),
    ) as Record<string, ReportExecutionStatus>,
  );

  const visibleEntries = report.entries.filter((entry) => {
    const [day, month, year] = entry.date.split("/");
    const isoDate = `${year}-${month}-${day}`;
    return isoDate >= periodStart && isoDate <= periodEnd;
  });

  const criticalCount = visibleEntries.filter(
    (entry) => entry.priority === "CRITICAL",
  ).length;

  return (
    <div className="space-y-6">
      <section className="app-surface card border">
        <div className="card-body gap-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Relatório técnico mensal</h2>
              <p className="mt-1 text-sm text-base-content/60">
                Consolidado mensal com incidentes, criticidade, ações e indicadores técnicos previstos em contrato.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-outline">
                Exportar PDF
              </button>
              <button type="button" className="btn btn-primary">
                Gerar consolidado
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="form-control">
              <span className="label-text mb-2">Período inicial</span>
              <input
                type="date"
                value={periodStart}
                onChange={(event) => setPeriodStart(event.target.value)}
                className="input input-bordered w-full"
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-2">Período final</span>
              <input
                type="date"
                value={periodEnd}
                onChange={(event) => setPeriodEnd(event.target.value)}
                className="input input-bordered w-full"
              />
            </label>
            <div className="flex items-end">
              <div className="app-surface-muted rounded-2xl border px-4 py-3 text-sm text-base-content/70">
                {visibleEntries.length} incidente(s) no período
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="app-surface-muted rounded-2xl border p-4">
              <p className="text-sm text-base-content/60">Competência</p>
              <p className="mt-2 text-2xl font-semibold">{report.monthLabel}</p>
            </div>
            <div className="app-surface-muted rounded-2xl border p-4">
              <p className="text-sm text-base-content/60">Gerado em</p>
              <p className="mt-2 text-sm font-medium">{formatDateTime(report.generatedAt)}</p>
            </div>
            <div className="app-surface-muted rounded-2xl border p-4">
              <p className="text-sm text-base-content/60">Incidentes no período</p>
              <p className="mt-2 text-2xl font-semibold">{visibleEntries.length}</p>
            </div>
            <div className="app-surface-muted rounded-2xl border p-4">
              <p className="text-sm text-base-content/60">Críticos no período</p>
              <p className="mt-2 text-2xl font-semibold">{criticalCount}</p>
            </div>
          </div>

          <div className="app-surface-muted rounded-2xl border p-4 text-sm text-base-content/70">
            Relatório técnico limitado às atividades previstas em contrato, sem
            natureza de auditoria, perícia técnica ou laudo judicial.
          </div>
        </div>
      </section>

      <section className="app-surface card border">
        <div className="card-body gap-5">
          <div>
            <h3 className="text-lg font-semibold">SLA por criticidade</h3>
            <p className="text-sm text-base-content/60">
              Prazo de primeira resposta por tipo de criticidade.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Criticidade</th>
                  <th>Descrição</th>
                  <th>SLA</th>
                </tr>
              </thead>
              <tbody>
                {slaRules.map((rule) => (
                  <tr key={rule.priority}>
                    <td className="font-medium">{incidentPriorityLabel[rule.priority]}</td>
                    <td>
                      <div>
                        <p className="font-medium">{rule.title}</p>
                        <p className="text-sm text-base-content/60">{rule.description}</p>
                      </div>
                    </td>
                    <td>{rule.firstResponseTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="app-surface card border">
        <div className="card-body gap-5">
          <div>
            <h3 className="text-lg font-semibold">Incidentes atendidos no período</h3>
            <p className="text-sm text-base-content/60">
              Ano, dia, mês, data, hora, minuto, segundo, tipo de erro, origem, SLA, criticidade e descrição.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Ano</th>
                  <th>Dia</th>
                  <th>Mês</th>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Min.</th>
                  <th>Seg.</th>
                  <th>Tipo de erro</th>
                  <th>Origem</th>
                  <th>SLA</th>
                  <th>Criticidade</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {visibleEntries.map((entry) => (
                  <tr key={entry.incidentId}>
                    <td>{entry.year}</td>
                    <td className="capitalize">{entry.day}</td>
                    <td className="capitalize">{entry.month}</td>
                    <td>{entry.date}</td>
                    <td>{entry.time}</td>
                    <td>{entry.minute}</td>
                    <td>{entry.second}</td>
                    <td>{incidentPriorityLabel[entry.errorType]}</td>
                    <td>{incidentSourceLabel[entry.source]}</td>
                    <td>{entry.slaTarget}</td>
                    <td>{incidentPriorityLabel[entry.priority]}</td>
                    <td className="min-w-80 text-sm">{entry.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr_0.9fr]">
        <article className="app-surface card border">
          <div className="card-body">
            <h3 className="text-lg font-semibold">Ações corretivas</h3>
            <ul className="mt-3 space-y-3 text-sm text-base-content/70">
              {report.correctiveActions.map((action) => (
                <li key={action} className="app-surface-muted rounded-2xl border p-4">
                  {action}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="app-surface card border">
          <div className="card-body">
            <h3 className="text-lg font-semibold">Ações preventivas</h3>
            <ul className="mt-3 space-y-3 text-sm text-base-content/70">
              {report.preventiveActions.map((action) => (
                <li key={action} className="app-surface-muted rounded-2xl border p-4">
                  {action}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="app-surface card border">
          <div className="card-body">
            <h3 className="text-lg font-semibold">Indicadores técnicos</h3>
            <div className="mt-3 space-y-3">
              {report.technicalIndicators.map((indicator) => (
                <div key={indicator.label} className="app-surface-muted rounded-2xl border p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm text-base-content/60">{indicator.label}</p>
                      <p className="mt-1 text-2xl font-semibold">{indicator.value}</p>
                    </div>
                    <label className="form-control w-full max-w-52">
                      <span className="label-text mb-2">Status técnico</span>
                      <select
                        className="select select-bordered w-full"
                        value={indicatorStatuses[indicator.label]}
                        onChange={(event) =>
                          setIndicatorStatuses((current) => ({
                            ...current,
                            [indicator.label]: event.target.value as ReportExecutionStatus,
                          }))
                        }
                      >
                        {(
                          Object.keys(reportExecutionStatusLabel) as ReportExecutionStatus[]
                        ).map((status) => (
                          <option key={status} value={status}>
                            {reportExecutionStatusLabel[status]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
