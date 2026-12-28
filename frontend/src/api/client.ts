import type { Answer, Document } from '../types'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

const UNREACHABLE = "Can't reach the server. Make sure the backend is running, then try again."

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(UNREACHABLE, 0)
  }
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(typeof body?.detail === 'string' ? body.detail : UNREACHABLE, response.status)
  }
  return body as T
}

export const fetchDocuments = () => request<Document[]>('/documents')

export const createSession = () =>
  request<{ session_id: string }>('/sessions', { method: 'POST' }).then((body) => body.session_id)

export const sendMessage = (sessionId: string, message: string) =>
  request<Answer>(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  })
