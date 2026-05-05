"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createIncident } from "@/lib/api";
import {
  dashboardIncidentPriorityLabel,
  incidentEnvironmentLabel,
  userRoleLabel,
} from "@/lib/labels";
import { mockProfiles } from "@/lib/mock-data";
import { getAuthSession } from "@/lib/session";
import type { IncidentEnvironment, IncidentLevel, UserRole } from "@/lib/types";

const priorityOptions: IncidentLevel[] = ["CRITICAL", "ERROR", "WARNING", "INFO"];
const environmentOptions: IncidentEnvironment[] = ["production", "staging", "local"];

function resolveRole(value: string | null): UserRole {
  return value === "CLIENT" ? "CLIENT" : "ADMIN";
}

export function NewIncidentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = resolveRole(searchParams.get("role"));
  const isClient = role === "CLIENT";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState<IncidentEnvironment>("production");
  const [priority, setPriority] = useState<IncidentLevel>("ERROR");
  const [contactName, setContactName] = useState(mockProfiles[role].fullName);
  const [contactEmail, setContactEmail] = useState(mockProfiles[role].email);
  const [authenticatedClientId, setAuthenticatedClientId] = useState<number | null>(null);
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const clientProfile = mockProfiles.CLIENT;
  const adminProfile = mockProfiles.ADMIN;

  useEffect(() => {
    const session = getAuthSession();

    if (!session) {
      return;
    }

    setContactName(session.user.name);
    setContactEmail(session.user.email);

    if (session.user.role === "CLIENT") {
      setAuthenticatedClientId(session.user.id);
    }
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const clientId = role === "CLIENT" ? authenticatedClientId : clientProfile.id;

    if (!clientId) {
      setErrorMessage(
        "Não foi possível identificar o cliente autenticado. Faça login novamente.",
      );
      return;
    }

    startTransition(async () => {
      try {
        const result = await createIncident({
          clientId,
          title,
          description,
          environment,
          priority,
          attachments: attachmentFiles,
        });

        setSuccessMessage(result.message || "Ticket criado com sucesso.");
        router.push(`/dashboard/incidents/${result.incident.id}?role=${role}`);
      } catch {
        setSuccessMessage(
          "API indisponível no momento. O formulário foi validado e está pronto para integração.",
        );
      }
    });
  }

  function handleAttachmentChange(event: React.ChangeEvent<HTMLInputElement>) {
    setAttachmentFiles(Array.from(event.target.files ?? []));
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="app-surface card border">
        <div className="card-body gap-6">
          <div>
            <div className="badge badge-outline">{userRoleLabel[role]}</div>
            <h2 className="mt-3 text-xl font-semibold tracking-tight">
              Registrar novo ticket
            </h2>
            <p className="mt-1 text-sm text-base-content/60">
              Descreva o impacto, o ambiente afetado e inclua o melhor contexto
              possível para acelerar o atendimento.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="form-control md:col-span-2">
                <span className="label-text mb-2">Resumo do problema</span>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex.: Falha ao emitir pedido no caixa"
                  className="input input-bordered w-full"
                />
              </label>

              <label className="form-control">
                <span className="label-text mb-2">Ambiente</span>
                <select
                  value={environment}
                  onChange={(event) =>
                    setEnvironment(event.target.value as IncidentEnvironment)
                  }
                  className="select select-bordered w-full"
                >
                  {environmentOptions.map((option) => (
                    <option key={option} value={option}>
                      {incidentEnvironmentLabel[option]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control">
                <span className="label-text mb-2">Prioridade</span>
                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as IncidentLevel)
                  }
                    className="select select-bordered w-full"
                >
                  {priorityOptions.map((option) => (
                    <option key={option} value={option}>
                      {dashboardIncidentPriorityLabel[option]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control md:col-span-2">
                <span className="label-text mb-2">Descrição detalhada</span>
                <textarea
                  required
                  rows={6}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Informe sintomas, passos para reproduzir, horário do impacto e qualquer contorno já tentado."
                  className="textarea textarea-bordered w-full"
                />
              </label>

              <label className="form-control">
                <span className="label-text mb-2">Responsável pelo envio</span>
                <input
                  type="text"
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  className="input input-bordered w-full"
                />
              </label>

              <label className="form-control">
                <span className="label-text mb-2">E-mail para retorno</span>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  className="input input-bordered w-full"
                />
              </label>

              {isClient ? (
                <div className="form-control md:col-span-2">
                  <span className="label-text mb-2">Anexar evidência</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                    multiple
                    onChange={handleAttachmentChange}
                    className="file-input file-input-bordered w-full"
                  />
                  <span className="mt-2 text-xs text-base-content/60">
                    Envie prints em `.png`, `.jpg` ou `.jpeg`.
                  </span>
                  {attachmentFiles.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {attachmentFiles.map((file) => (
                        <span
                          key={`${file.name}-${file.size}`}
                          className="badge badge-outline"
                        >
                          {file.name}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="form-control md:col-span-2">
                  <span className="label-text mb-2">Observação sobre anexos</span>
                  <div className="app-surface-muted rounded-2xl border border-dashed px-4 py-3 text-sm text-base-content/60">
                    O upload de evidências para abertura manual ficará disponível após a integração do envio de arquivos.
                  </div>
                </div>
              )}
            </div>

            {errorMessage ? (
              <div className="alert alert-error text-sm">{errorMessage}</div>
            ) : null}

            {successMessage ? (
              <div className="alert alert-success text-sm">{successMessage}</div>
            ) : null}

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => router.push(`/dashboard/incidents?role=${role}`)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={isPending}>
                {isPending ? "Abrindo ticket..." : "Abrir ticket"}
              </button>
            </div>
          </form>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="app-surface-muted rounded-3xl border p-5">
          <p className="text-sm font-medium">Conta vinculada</p>
          <p className="mt-2 text-xl font-semibold">{clientProfile.companyName}</p>
          {role === "ADMIN" ? (
            <p className="mt-3 text-sm text-base-content/60">
              Sessão administrativa aberta por {adminProfile.fullName}.
            </p>
          ) : null}
        </section>

        <section className="app-surface-muted rounded-3xl border p-5">
          <h3 className="text-base font-semibold">Checklist mínimo</h3>
          <ul className="mt-3 space-y-2 text-sm text-base-content/70">
            <li>Informar o fluxo afetado e o horário aproximado do erro.</li>
            <li>Indicar se o problema ocorre em produção ou homologação.</li>
            <li>Adicionar evidências ou observações.</li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
