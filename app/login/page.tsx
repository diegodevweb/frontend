import Link from "next/link";

const accessCards = [
  {
    title: "Acesso admin",
    description:
      "Visão geral de todos os incidentes, com foco em triagem e acompanhamento.",
    href: "/dashboard/incidents?role=ADMIN",
    button: "Entrar como admin",
  },
  {
    title: "Acesso client",
    description:
      "Fluxo pensado para abrir incidente manual, acompanhar status e enviar evidências.",
    href: "/dashboard/incidents?role=CLIENT",
    button: "Entrar como cliente",
  },
];

export default function LoginPage() {
  return (
    <main className="app-main min-h-screen">
      <section className="hero min-h-screen px-6">
        <div className="hero-content w-full max-w-6xl flex-col gap-10 lg:flex-row lg:items-stretch">
          <div className="w-full lg:max-w-xl">
            <div className="badge badge-outline badge-primary mb-5">
              Ticket Tracker
            </div>
            <h1 className="text-5xl font-semibold tracking-tight">
              Dashboard de tickets e suporte operacional
            </h1>
            <p className="mt-5 text-base leading-7 text-base-content/65">
              Plataforma de acompanhamento de incidentes, logs e evidências para
              equipes de suporte e clientes.
            </p>
          </div>

          <div className="grid w-full gap-4 lg:grid-cols-2">
            {accessCards.map((card) => (
              <div
                key={card.title}
                className="app-surface card border"
              >
                <div className="card-body justify-between">
                  <div>
                    <h2 className="card-title text-2xl">{card.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-base-content/65">
                      {card.description}
                    </p>
                  </div>
                  <div className="card-actions justify-end">
                    <Link href={card.href} className="btn btn-primary">
                      {card.button}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
