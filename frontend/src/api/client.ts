import { useAuthStore } from '../store/useAuthStore'

const BASE = import.meta.env.VITE_API_URL ?? ''

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  if (res.status === 401) {
    useAuthStore.getState().logout()
    throw new Error('Session expired')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail ?? `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  login: (email: string, password: string) =>
    request<{ access_token: string; refresh_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request('/auth/me'),
  tickets: {
    list: () => request<unknown[]>('/tickets'),
    create: (body: unknown) => request('/tickets', { method: 'POST', body: JSON.stringify(body) }),
    get: (id: string) => request(`/tickets/${id}`),
    updateStatus: (id: string, status: string) =>
      request(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    comment: (id: string, body: string) =>
      request(`/tickets/${id}/comments`, { method: 'POST', body: JSON.stringify({ body }) }),
  },
  assets: {
    list: () => request<unknown[]>('/assets'),
    create: (body: unknown) => request('/assets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) =>
      request(`/assets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },
  users: {
    list: () => request<unknown[]>('/users'),
    create: (body: unknown) => request('/users', { method: 'POST', body: JSON.stringify(body) }),
  },
}
