"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateIncident } from "@/lib/api";
import { incidentStatusLabel } from "@/lib/labels";
import type { Incident, IncidentStatus, UserRole } from "@/lib/types";

const statusOptions: IncidentStatus[] = ["OPEN", "PENDING", "IN_PROGRESS", "RESOLVED"];

type AttachmentDraft = {
  filename: string;
  url: string;
  mimeType: string;
};

export function IncidentManagementPanel({
  incident,
  role,
}: {
  incident: Incident;
  role: UserRole;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<IncidentStatus>(incident.status);
  const [correctiveActions, setCorrectiveActions] = useState(
    incident.correctiveActions ?? "",
  );
  const [attachments, setAttachments] = useState<AttachmentDraft[]>(
    incident.attachments
      .filter((attachment) => attachment.category === "CORRECTIVE_ACTION")
      .map((attachment) => ({
        filename: attachment.filename,
        url: attachment.url,
        mimeType: attachment.mimeType,
      })),
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const readOnly = role === "CLIENT";

  function updateAttachment(index: number, field: keyof AttachmentDraft, value: string) {
    setAttachments((current) =>
      current.map((attachment, attachmentIndex) =>
        attachmentIndex === index ? { ...attachment, [field]: value } : attachment,
      ),
    );
  }

  function addAttachment() {
    setAttachments((current) => [...current, { filename: "", url: "", mimeType: "image/png" }]);
  }

  function removeAttachment(index: number) {
    setAttachments((current) => current.filter((_, attachmentIndex) => attachmentIndex !== index));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setError(null);

    startTransition(async () => {
      try {
        await updateIncident(incident.id, {
          status,
          correctiveActions,
          correctiveActionAttachments: attachments.filter(
            (attachment) => attachment.filename.trim() && attachment.url.trim(),
          ),
        });
        setFeedback("Chamado atualizado com sucesso.");
        router.refresh();
      } catch {
        setError("Não foi possível atualizar o chamado.");
      }
    });
  }

  return (
    <section className="app-surface card border">
      <div className="card-body gap-6">
        <div>
          <h3 className="text-lg font-semibold">Gestão do chamado</h3>
          <p className="text-sm text-base-content/60">
            Atualize status, descreva a ação corretiva executada e relacione prints da solução.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="form-control">
            <span className="label-text mb-2">Status do chamado</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as IncidentStatus)}
              className="select select-bordered w-full"
              disabled={readOnly}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {incidentStatusLabel[option]}
                </option>
              ))}
            </select>
          </label>

          <label className="form-control">
            <span className="label-text mb-2">Ações corretivas</span>
            <textarea
              rows={6}
              value={correctiveActions}
              onChange={(event) => setCorrectiveActions(event.target.value)}
              className="textarea textarea-bordered w-full"
              placeholder="Descreva o que foi feito para resolver o incidente."
              disabled={readOnly}
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">Prints da correção</p>
                <p className="text-sm text-base-content/60">
                  Informe nome e URL de cada evidência anexada.
                </p>
              </div>
              {!readOnly ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={addAttachment}>
                  Adicionar print
                </button>
              ) : null}
            </div>

            {attachments.length ? (
              attachments.map((attachment, index) => (
                <div key={`${attachment.url}-${index}`} className="app-surface-muted rounded-2xl border p-4">
                  <div className="grid gap-3 md:grid-cols-[1fr_1.2fr_auto]">
                    <label className="form-control">
                      <span className="label-text mb-2">Nome</span>
                      <input
                        type="text"
                        value={attachment.filename}
                        onChange={(event) => updateAttachment(index, "filename", event.target.value)}
                        className="input input-bordered w-full"
                        disabled={readOnly}
                      />
                    </label>
                    <label className="form-control">
                      <span className="label-text mb-2">URL</span>
                      <input
                        type="url"
                        value={attachment.url}
                        onChange={(event) => updateAttachment(index, "url", event.target.value)}
                        className="input input-bordered w-full"
                        placeholder="https://..."
                        disabled={readOnly}
                      />
                    </label>
                    {!readOnly ? (
                      <div className="flex items-end">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => removeAttachment(index)}
                        >
                          Remover
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))
            ) : (
              <div className="app-surface-muted rounded-2xl border border-dashed p-4 text-sm text-base-content/60">
                Nenhum print informado.
              </div>
            )}
          </div>

          {feedback ? <div className="alert alert-success text-sm">{feedback}</div> : null}
          {error ? <div className="alert alert-error text-sm">{error}</div> : null}

          {!readOnly ? (
            <div className="flex justify-end">
              <button type="submit" className="btn btn-primary" disabled={isPending}>
                {isPending ? "Salvando..." : "Salvar atualização"}
              </button>
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
}
