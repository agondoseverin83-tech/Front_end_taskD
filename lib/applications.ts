import { api } from "./api";

export type Application = {
  collaboratorId: string;
  taskId: string;
  status: "sent" | "selected" | "rejected" | "declined" | "withdrawn" | "expired";
  agreedAmount: number | null;
  appliedAt: string;
};

export const applyToTask = (taskId: string, motivationMessage?: string) =>
  api<Application>("offer", `/tasks/${taskId}/applications`, {
    method: "POST",
    body: JSON.stringify({ motivationMessage }),
  });
  export const decideApplication = (
  taskId: string,
  collaboratorId: string,
  body: { status: "selected" | "rejected"; agreedAmount?: number; rejectionReason?: string },
) =>
  api<Application>("offer", `/tasks/${taskId}/applications/${collaboratorId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });