import type {
  ClientAccount,
  DashboardSummary,
  Incident,
  MonthlyReport,
  SlaRule,
  UserProfile,
} from "./types";

export const mockIncidents: Incident[] = [
  {
    id: 101,
    title: "Falha na emissão de NF-e",
    description: "O emissor retornou NCM inexistente durante a autorização.",
    status: "OPEN",
    priority: "CRITICAL",
    source: "WEBHOOK",
    environment: "production",
    clientName: "Atacado Delta",
    createdAt: "2026-04-29T15:30:00.000Z",
    logs: [
      {
        id: 1,
        message: "[778] Rejeição: Informado NCM inexistente [nItem:1]",
        level: "ERROR",
        occurredAt: "2026-04-29T15:30:00.000Z",
        metadata: {
          file: "InvoiceController.php",
          line: 120,
        },
      },
    ],
    attachments: [],
  },
  {
    id: 102,
    title: "Checkout intermitente no painel do cliente",
    description: "Cliente relata timeout ao confirmar pedido pelo painel.",
    status: "IN_PROGRESS",
    priority: "ERROR",
    source: "DASHBOARD",
    environment: "production",
    clientName: "Atacado Delta",
    createdAt: "2026-04-28T20:12:00.000Z",
    logs: [
      {
        id: 2,
        message: "Gateway demorou além do limite configurado",
        level: "WARNING",
        occurredAt: "2026-04-28T20:12:00.000Z",
      },
    ],
    attachments: [
      {
        id: 1,
        filename: "checkout-timeout.png",
        mimeType: "image/png",
        url: "#",
      },
    ],
  },
  {
    id: 104,
    title: "Checkout intermitente",
    description: "Time interno monitora falha parcial reportada por outro cliente.",
    status: "OPEN",
    priority: "WARNING",
    source: "DASHBOARD",
    environment: "production",
    clientName: "Clube Sigma",
    createdAt: "2026-04-26T13:12:00.000Z",
    logs: [
      {
        id: 4,
        message: "Fila de autorização com aumento de latência",
        level: "WARNING",
        occurredAt: "2026-04-26T13:12:00.000Z",
      },
    ],
    attachments: [],
  },
  {
    id: 103,
    title: "Webhook sem autenticação",
    description: "Tentativas rejeitadas por ausência de API key.",
    status: "RESOLVED",
    priority: "INFO",
    source: "WEBHOOK",
    environment: "staging",
    clientName: "Laboratório Aurora",
    createdAt: "2026-04-27T09:05:00.000Z",
    logs: [
      {
        id: 3,
        message: "API key ausente no header x-api-key",
        level: "INFO",
        occurredAt: "2026-04-27T09:05:00.000Z",
      },
    ],
    attachments: [],
  },
];

export const dashboardSummary: DashboardSummary = {
  total: mockIncidents.length,
  open: mockIncidents.filter((incident) => incident.status === "OPEN").length,
  critical: mockIncidents.filter(
    (incident) => incident.priority === "CRITICAL",
  ).length,
  webhook: mockIncidents.filter((incident) => incident.source === "WEBHOOK")
    .length,
};

export const slaRules: SlaRule[] = [
  {
    priority: "CRITICAL",
    title: "Sistema indisponível ou emissão totalmente bloqueada",
    description: "Incidentes com impacto total na operação principal do cliente.",
    firstResponseTarget: "até 2h úteis",
  },
  {
    priority: "ERROR",
    title: "Emissão parcialmente bloqueada",
    description: "Falhas relevantes com impacto alto, mas ainda com operação parcial.",
    firstResponseTarget: "até 4h úteis",
  },
  {
    priority: "WARNING",
    title: "Erro com contorno operacional",
    description: "Problemas que exigem atenção, porém com fluxo alternativo possível.",
    firstResponseTarget: "até 1 dia útil",
  },
  {
    priority: "INFO",
    title: "Dúvidas ou ajustes simples",
    description: "Solicitações sem indisponibilidade e com baixo impacto operacional.",
    firstResponseTarget: "até 2 dias úteis",
  },
];

export const monthlyReport: MonthlyReport = {
  monthLabel: "Abril/2026",
  generatedAt: "2026-04-29T18:00:00.000Z",
  entries: mockIncidents.map((incident) => {
    const createdAt = new Date(incident.createdAt);
    const slaTarget =
      slaRules.find((rule) => rule.priority === incident.priority)
        ?.firstResponseTarget ?? "não definido";

    return {
      incidentId: incident.id,
      year: createdAt.getUTCFullYear(),
      month: createdAt.toLocaleString("pt-BR", {
        month: "long",
        timeZone: "UTC",
      }),
      day: createdAt.toLocaleString("pt-BR", {
        weekday: "long",
        timeZone: "UTC",
      }),
      date: createdAt.toLocaleDateString("pt-BR", { timeZone: "UTC" }),
      time: createdAt.toLocaleTimeString("pt-BR", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      minute: createdAt.toLocaleTimeString("pt-BR", {
        timeZone: "UTC",
        minute: "2-digit",
      }),
      second: createdAt.toLocaleTimeString("pt-BR", {
        timeZone: "UTC",
        second: "2-digit",
      }),
      errorType: incident.priority,
      source: incident.source,
      slaTarget,
      priority: incident.priority,
      description: incident.description,
    };
  }),
  correctiveActions: [
    "Ajuste de regras de validação fiscal para prevenir rejeições de NCM.",
    "Reconfiguração de timeout no gateway com monitoramento reforçado.",
    "Padronização de autenticação de webhook com chave obrigatória por cliente.",
  ],
  preventiveActions: [
    "Checklist mensal de credenciais e webhooks ativos.",
    "Revisão preventiva do emissor fiscal antes de virada de versão.",
    "Alertas operacionais para aumento de erros por origem.",
  ],
  technicalIndicators: [
    {
      label: "Incidentes atendidos",
      value: String(mockIncidents.length),
      status: "ATTENDED",
    },
    {
      label: "Percentual críticos",
      value: "33%",
      status: "IN_PROGRESS",
    },
    {
      label: "Tempo médio de primeira resposta",
      value: "1h42",
      status: "ATTENDED",
    },
    {
      label: "Origem via webhook",
      value: "67%",
      status: "PENDING",
    },
  ],
};

export const mockProfiles: Record<"ADMIN" | "CLIENT", UserProfile> = {
  ADMIN: {
    id: 1,
    role: "ADMIN",
    fullName: "Diego Rodrigues",
    email: "diego.devwebb@gmail.com",
    phone: "(11) 99876-2211",
    companyName: "Tevah Solutions",
    document: "12.345.678/0001-55",
    plan: "Operação avançada",
    preferredContact: "E-mail",
  },
  CLIENT: {
    id: 2,
    role: "CLIENT",
    fullName: "Marcos Vieira",
    email: "marcos.vieira@atacadodelta.com.br",
    phone: "(31) 98888-1122",
    companyName: "Atacado Delta",
    document: "44.555.666/0001-90",
    plan: "Suporte monitorado",
    preferredContact: "WhatsApp + e-mail",
  },
};

export const mockClients: ClientAccount[] = [
  {
    id: 101,
    companyName: "Atacado Delta",
    contactName: "Marcos Vieira",
    email: "marcos.vieira@atacadodelta.com.br",
    phone: "(31) 98888-1122",
    environment: "production",
    activeIncidents: 1,
    slaPlan: "Crítico 2h / Alta 4h",
  },
  {
    id: 102,
    companyName: "Clube Sigma",
    contactName: "Fernanda Costa",
    email: "fernanda.costa@clubesigma.com",
    phone: "(21) 97777-4433",
    environment: "production",
    activeIncidents: 1,
    slaPlan: "Operação contínua",
  },
  {
    id: 103,
    companyName: "Laboratório Aurora",
    contactName: "Bianca Souza",
    email: "bianca.souza@aurora.lab",
    phone: "(41) 96666-7788",
    environment: "staging",
    activeIncidents: 0,
    slaPlan: "Monitoramento homologação",
  },
];
