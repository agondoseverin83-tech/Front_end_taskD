import { api } from "./api";

export type Skill = { id: string; name: string };

export type OpenTask = {
  id: string;
  name: string;
  description: string;
  deadline: string;
  requiredLevel: "beginner" | "intermediate" | "confirmed" | "expert";
  minBudget: number;
  maxBudget: number;
  currency: string;
  placesLeft: number;
  delegatorName: string;
  skills: Array<string | Skill>;
};

export type OpenTaskPage = {
  items: OpenTask[];
  page: number;
  pageSize: number;
  total: number;
};
export type OpenTaskDetail = {
  id: string;
  name: string;
  description: string;
  deadline: string;
  requiredLevel: OpenTask["requiredLevel"];
  minBudget: number;
  maxBudget: number;
  currency: string;
  offerName: string;
  placesLeft: number;
  delegator: { name: string; rating: number | null; reviewsCount: number };
  skills: Array<string | Skill>;
  filesCount: number;
  quiz: unknown | null;
  alreadyApplied: boolean;
};

export type ListOpenTasksParams = {
  q?: string;
  skillIds?: string[];
  page?: number;
  pageSize?: number;
};

export const LEVEL_LABELS: Record<OpenTask["requiredLevel"], string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  confirmed: "Confirmé",
  expert: "Expert",
};

export const skillName = (skill: string | Skill) =>
  typeof skill === "string" ? skill : skill.name;

export const formatBudget = (task: OpenTask) =>
  `${task.currency} ${task.minBudget.toLocaleString("fr-FR")} - ${task.maxBudget.toLocaleString("fr-FR")}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

function toQueryString(params: ListOpenTasksParams): string {
  const query = new URLSearchParams();
  if (params.q && params.q.trim().length >= 2) query.set("q", params.q.trim());
  if (params.skillIds?.length) query.set("skillIds", params.skillIds.join(","));
  if (params.page) query.set("page", String(params.page));
  if (params.pageSize) query.set("pageSize", String(params.pageSize));
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const listOpenTasks = (params: ListOpenTasksParams = {}) =>
  api<OpenTaskPage>("offer", `/tasks${toQueryString(params)}`);

export const listSkills = () => api<Skill[]>("offer", "/skills");

export const getOpenTask = (taskId: string) => api<OpenTaskDetail>("offer", `/tasks/${taskId}`);