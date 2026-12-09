import { api } from "./api";

export type RequiredLevel = "beginner" | "intermediate" | "confirmed" | "expert";

export const LEVEL_OPTIONS: { value: RequiredLevel; label: string }[] = [
  { value: "beginner", label: "Débutant" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "confirmed", label: "Confirmé" },
  { value: "expert", label: "Expert" },
];

export type CreateOfferInput = {
  name: string;
  minBudget: number;
  maxBudget: number;
  description?: string;
};

export const createOffer = (input: CreateOfferInput) =>
  api<{ id: string }>("offer", "/offers", {
    method: "POST",
    body: JSON.stringify(input),
  });

export type CreateTaskInput = {
  name: string;
  description: string;
  deadline: string; // "2027-01-15"
  minBudget: number;
  maxBudget: number;
  requiredLevel: RequiredLevel;
  placesCount?: number;
  skillIds: string[];
  publish?: boolean;
};

export const createTask = (offerId: string, input: CreateTaskInput) =>
  api<unknown>("offer", `/offers/${offerId}/tasks`, {
    method: "POST",
    body: JSON.stringify(input),
  });

export type OfferStatus = "waiting" | "in_progress" | "finished";

export type MyOffer = {
  id: string;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  createdAt: string;
  status: OfferStatus | string;
  tasksCount: number;
  applicationsCount: number;
  nextDeadline: string | null;
};

export type MyOfferPage = {
  items: MyOffer[];
  page: number;
  pageSize: number;
  total: number;
};

export const OFFER_STATUS_LABELS: Record<string, string> = {
  waiting: "En attente",
  in_progress: "En cours",
  finished: "Terminée",
};

export type ListMyOffersParams = {
  q?: string;
  status?: OfferStatus;
  page?: number;
  pageSize?: number;
};

export function listMyOffers(params: ListMyOffersParams = {}) {
  const query = new URLSearchParams();
  if (params.q && params.q.trim().length >= 2) query.set("q", params.q.trim());
  if (params.status) query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  if (params.pageSize) query.set("pageSize", String(params.pageSize));
  const text = query.toString();
  return api<MyOfferPage>("offer", `/offers${text ? `?${text}` : ""}`);
}
export type OfferTask = {
  id: string;
  name: string;
  description: string;
  deadline: string;
  status: string;
  minBudget: number;
  maxBudget: number;
  requiredLevel: RequiredLevel;
  placesCount: number;
  applicationsCount: number;
  selectedCount: number;
  skills: { id: string; name: string }[];
};

export type OfferDetail = {
  id: string;
  name: string;
  description: string | null;
  minBudget: number;
  maxBudget: number;
  currency: string;
  createdAt: string;
  status: string;
  tasksCount: number;
  availableTasksCount: number;
  nextDeadline: string | null;
  tasks: OfferTask[];
};

export type Candidate = {
  collaboratorId: string;
  firstNames: string;
  lastName: string;
  title: string | null;
  status: "sent" | "selected" | "rejected" | "declined" | "withdrawn" | "expired";
  motivationMessage: string | null;
  motivationExcerpt: string | null;
  appliedAt: string;
  agreedAmount: number | null;
  quizScore: number | null;
};

export const CANDIDATE_STATUS_LABELS: Record<Candidate["status"], string> = {
  sent: "Candidature reçue",
  selected: "Retenu",
  rejected: "Refusée",
  declined: "A décliné",
  withdrawn: "Retirée",
  expired: "Expirée",
};

export const getMyOffer = (offerId: string) =>
  api<OfferDetail>("offer", `/offers/${offerId}`);

export const listCandidates = (offerId: string, taskId: string, includeRejected = false) =>
  api<Candidate[]>(
    "offer",
    `/offers/${offerId}/tasks/${taskId}/applications${includeRejected ? "?includeRejected=true" : ""}`,
  );