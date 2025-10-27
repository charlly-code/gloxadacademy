export type Tokens = { accessToken: string; refreshToken?: string }

const ACCESS_KEY = 'ga_access_token'
const REFRESH_KEY = 'ga_refresh_token'

export function setTokens(tokens: Tokens) {
  if (tokens.accessToken) localStorage.setItem(ACCESS_KEY, tokens.accessToken)
  if (tokens.refreshToken) localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(REFRESH_KEY)
}

export function clearTokens() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return null
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    })
    if (!res.ok) return null
    const data = await res.json()
    const newAccessToken = data?.accessToken as string | undefined
    if (!newAccessToken) return null
    localStorage.setItem(ACCESS_KEY, newAccessToken)
    return newAccessToken
  } catch {
    return null
  }
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const token = getAccessToken()
  const headers = new Headers(init.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (!headers.get('Content-Type') && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  const doFetch = () => fetch(input, { ...init, headers })
  let res = await doFetch()
  if (res.status === 401) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`)
      res = await doFetch()
    }
  }
  return res
}

export async function logout() {
  try {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      })
    }
  } catch (error) {
    console.error('Logout API error:', error)
  } finally {
    clearTokens()
  }
}


