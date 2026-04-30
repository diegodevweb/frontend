export type IncidentLevel = "INFO" | "WARNING" | "ERROR" | "CRITICAL";
export type IncidentStatus = "OPEN" | "PENDING" | "IN_PROGRESS" | "RESOLVED";
export type IncidentSource = "WEBHOOK" | "DASHBOARD";
export type UserRole = "ADMIN" | "CLIENT";
export type IncidentEnvironment = "production" | "staging" | "local";
export type IncidentFilter = "ALL" | "WEBHOOK" | "DASHBOARD" | "PRODUCTION";
export type ReportExecutionStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "ATTENDED"
  | "ESCALATED";

export type IncidentLog = {
  id: number;
  message: string;
  level: IncidentLevel;
  occurredAt?: string;
  metadata?: Record<string, unknown>;
};

export type IncidentAttachment = {
  id: number;
  filename: string;
  mimeType: string;
  url: string;
};

export type Incident = {
  id: number;
  title: string;
  description: string;
  status: IncidentStatus;
  priority: IncidentLevel;
  source: IncidentSource;
  environment: IncidentEnvironment;
  clientName: string;
  createdAt: string;
  logs: IncidentLog[];
  attachments: IncidentAttachment[];
};

export type DashboardSummary = {
  total: number;
  open: number;
  critical: number;
  webhook: number;
};

export type UserProfile = {
  id: number;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  document: string;
  plan: string;
  preferredContact: string;
};

export type ClientAccount = {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  environment: IncidentEnvironment;
  activeIncidents: number;
  slaPlan: string;
};

export type SlaRule = {
  priority: IncidentLevel;
  title: string;
  description: string;
  firstResponseTarget: string;
};

export type MonthlyReportEntry = {
  incidentId: number;
  year: number;
  month: string;
  day: string;
  date: string;
  time: string;
  minute: string;
  second: string;
  errorType: IncidentLevel;
  source: IncidentSource;
  slaTarget: string;
  priority: IncidentLevel;
  description: string;
};

export type MonthlyReport = {
  monthLabel: string;
  generatedAt: string;
  entries: MonthlyReportEntry[];
  correctiveActions: string[];
  preventiveActions: string[];
  technicalIndicators: {
    label: string;
    value: string;
    status: ReportExecutionStatus;
  }[];
};
