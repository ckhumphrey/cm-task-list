const BASE = 'http://localhost:8080/api'

let onUnauthenticated = null
export function setLogoutHandler(fn) { onUnauthenticated = fn }

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

async function handleResponse(res) {
  if (res.status === 204) return null
  if (res.status === 401) {
    const authMessage = 'Session expired. Please sign in again.'
    if (onUnauthenticated) onUnauthenticated(authMessage)
    const err = new Error(authMessage)
    err.status = 401
    throw err
  }
  const data = await res.json()
  if (!res.ok) {
    const message = data.errors
      ? JSON.stringify(data.errors)
      : (data.message || 'Something went wrong')
    throw new Error(message)
  }
  return data
}

// Auth

export async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.message || 'Invalid credentials')
  }
  return res.json()
}

// Tasks

export async function getTasks(token, filter = 'all', sortBy = 'createdAt', sortOrder = 'desc') {
  const res = await fetch(`${BASE}/tasks?filter=${filter}&sortBy=${sortBy}&sortOrder=${sortOrder}`, {
    headers: authHeaders(token),
  })
  return handleResponse(res)
}

export async function createTask(token, data) {
  const res = await fetch(`${BASE}/tasks`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })
  return handleResponse(res)
}

export async function updateTask(token, id, data) {
  const res = await fetch(`${BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })
  return handleResponse(res)
}

export async function seedTasks(token) {
  const res = await fetch(`${BASE}/dev/seed`, {
    method: 'POST',
    headers: authHeaders(token),
  })
  return handleResponse(res)
}

export async function deleteTask(token, id) {
  const res = await fetch(`${BASE}/tasks/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })
  return handleResponse(res)
}
