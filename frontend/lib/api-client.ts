/**
 * ApiLabs — Express backend client
 *
 * Usage:
 *   import { api } from "@/lib/api-client";
 *   const { token, user } = await api.auth.login(email, password);
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// ─── Token storage ────────────────────────────────────────────────────────────
export const tokenStore = {
  get: () =>
    typeof window !== "undefined"
      ? localStorage.getItem("apilabs_token")
      : null,
  set: (t: string) => localStorage.setItem("apilabs_token", t),
  remove: () => localStorage.removeItem("apilabs_token"),
};

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
async function request<T = any>(
  path: string,
  options: RequestInit & { params?: Record<string, string> } = {},
): Promise<T> {
  const { params, ...fetchOptions } = options;

  let url = `${BASE_URL}${path}`;
  if (params) {
    const qs = new URLSearchParams(params).toString();
    url += `?${qs}`;
  }

  const token = tokenStore.get();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(url, { ...fetchOptions, headers });

  // Handle 401 — clear token
  if (res.status === 401) {
    tokenStore.remove();
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      typeof data.error === "string"
        ? data.error
        : JSON.stringify(data.error) || res.statusText;
    throw new Error(msg);
  }

  return data as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (email: string, password: string, name = "") =>
    request<{ token: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<any>("/auth/me"),

  updateProfile: (data: { name?: string; image?: string }) =>
    request<any>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  updatePassword: (currentPassword: string, newPassword: string) =>
    request<{ success: boolean }>("/auth/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  refresh: () =>
    request<{ token: string }>("/auth/refresh", { method: "POST" }),
};

// ─── Collections ──────────────────────────────────────────────────────────────
export const collectionsApi = {
  getAll: (type?: "REST" | "GRAPHQL") =>
    request<any[]>("/collections", { params: type ? { type } : undefined }),

  getById: (id: string) => request<any>(`/collections/${id}`),

  create: (
    name: string,
    parentId: string | null,
    type: "REST" | "GRAPHQL" = "REST",
  ) =>
    request<any>("/collections", {
      method: "POST",
      body: JSON.stringify({ name, parentId, type }),
    }),

  rename: (id: string, name: string) =>
    request<any>(`/collections/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>("/collections", {
      method: "DELETE",
      params: { id },
    }),

  saveRequest: (collectionId: string, request: any, requestId?: string) =>
    request<{ success: boolean }>("/collections", {
      method: "PUT",
      body: JSON.stringify({ collectionId, requestId, request }),
    }),

  deleteRequest: (collectionId: string, requestId: string) =>
    request<{ success: boolean }>(
      `/collections/${collectionId}/requests/${requestId}`,
      {
        method: "DELETE",
      },
    ),
};

// ─── Environments ─────────────────────────────────────────────────────────────
export const environmentsApi = {
  getAll: () => request<any[]>("/environments"),

  create: (name: string, variables: any[] = []) =>
    request<any>("/environments", {
      method: "POST",
      body: JSON.stringify({ name, variables }),
    }),

  update: (env: { _id: string; name: string; variables: any[] }) =>
    request<any>("/environments", {
      method: "PUT",
      body: JSON.stringify(env),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>("/environments", {
      method: "DELETE",
      params: { id },
    }),
};

// ─── History ──────────────────────────────────────────────────────────────────
export const historyApi = {
  getAll: (limit = 50) =>
    request<any[]>("/history", { params: { limit: String(limit) } }),

  add: (entry: {
    method: string;
    url: string;
    status?: number;
    duration?: number;
  }) =>
    request<{ success: boolean }>("/history", {
      method: "POST",
      body: JSON.stringify(entry),
    }),

  deleteAll: () =>
    request<{ success: boolean }>("/history", { method: "DELETE" }),

  deleteOne: (id: string) =>
    request<{ success: boolean }>(`/history/${id}`, { method: "DELETE" }),
};

// ─── Proxy ────────────────────────────────────────────────────────────────────
export const proxyApi = {
  send: (opts: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    params?: Record<string, string>;
    body?: string;
  }) => request<any>("/proxy", { method: "POST", body: JSON.stringify(opts) }),
};

// ─── Echo ─────────────────────────────────────────────────────────────────────
export const echoApi = {
  get: () => request<any>("/echo"),
  sseUrl: () => `${BASE_URL}/echo/sse`,
};

// ─── Unified export ───────────────────────────────────────────────────────────
export const api = {
  auth: authApi,
  collections: collectionsApi,
  environments: environmentsApi,
  history: historyApi,
  proxy: proxyApi,
  echo: echoApi,
};
