import { Topbar } from "@/components/dashboard/topbar";
import { ClientListEditor } from "@/components/profile/client-list-editor";
import { mockClients, mockProfiles } from "@/lib/mock-data";
import { getInitials, resolveRole } from "@/lib/session";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const activeRole = resolveRole(role);

  return (
    <div>
      <Topbar
        title="Clientes"
        subtitle="Página administrativa para revisão e atualização dos dados cadastrais e operacionais dos clientes."
        userInitials={getInitials(mockProfiles[activeRole].fullName)}
      />

      <div className="space-y-6 p-6">
        {activeRole === "ADMIN" ? (
          <>
            <div className="app-surface card border">
              <div className="card-body">
                <h2 className="text-xl font-semibold tracking-tight">
                  Gestão administrativa de contas
                </h2>
                <p className="text-sm text-base-content/60">
                  Edição mockada de dados cadastrais, contatos e contexto
                  operacional de clientes atendidos pela equipe administrativa.
                </p>
              </div>
            </div>

            <ClientListEditor clients={mockClients} />
          </>
        ) : (
          <div className="app-surface card border">
            <div className="card-body">
              <h2 className="text-xl font-semibold tracking-tight">
                Área exclusiva do admin
              </h2>
              <p className="text-sm text-base-content/60">
                Para o perfil de cliente, os dados cadastrais ficam disponíveis
                apenas em "Meu perfil". A administração de outras contas é
                restrita ao time interno.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
