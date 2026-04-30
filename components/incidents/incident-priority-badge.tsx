import { incidentPriorityLabel } from "@/lib/labels";
import type { IncidentLevel } from "@/lib/types";

const priorityClassName: Record<IncidentLevel, string> = {
  INFO: "badge-ghost",
  WARNING: "badge-warning",
  ERROR: "badge-secondary",
  CRITICAL: "badge-error",
};

export function IncidentPriorityBadge({
  priority,
}: {
  priority: IncidentLevel;
}) {
  return (
    <span className={`badge badge-outline ${priorityClassName[priority]}`}>
      {incidentPriorityLabel[priority]}
    </span>
  );
}
