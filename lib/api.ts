export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Service = "identity" | "offer";

export async function api<T>(
  service: Service,
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`/api/${service}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    const message =
      problem?.title ??
      (Array.isArray(problem?.message) ? problem.message.join(" · ") : problem?.message) ??
      "Erreur inattendue";
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}