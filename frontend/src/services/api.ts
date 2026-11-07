const API_BASE_URL = 'http://127.0.0.1:8000'

// Shared promise prevents multiple refresh requests at the same time.
let refreshPromise: Promise<string | null> | null = null

function clearAuthSession() {
  sessionStorage.removeItem('user')
  sessionStorage.removeItem('accessToken')
  sessionStorage.removeItem('refreshToken')

  window.location.replace('/login')
}

async function refreshAccessToken(): Promise<string | null> {
  // Reuse an existing refresh request if one is already running.
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = sessionStorage.getItem('refreshToken')

      if (!refreshToken) {
        return null
      }

      const response = await fetch(
        `${API_BASE_URL}/api/auth/token/refresh/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            refresh: refreshToken,
          }),
        }
      )

      if (!response.ok) {
        return null
      }

      const result = await response.json()

      if (!result.access) {
        return null
      }

      sessionStorage.setItem('accessToken', result.access)

      return result.access as string
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  // Remember which token was used for the original request.
  const originalToken = sessionStorage.getItem('accessToken')

  const headers = new Headers(options.headers)

  if (originalToken) {
    headers.set('Authorization', `Bearer ${originalToken}`)
  }

  // Send the original request.
  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  // Only refresh when the server rejects the access token.
  if (response.status !== 401) {
    return response
  }

  // Another request may have already refreshed the token.
  const latestToken = sessionStorage.getItem('accessToken')

  let newAccessToken: string | null

  if (latestToken && latestToken !== originalToken) {
    newAccessToken = latestToken
  } else {
    newAccessToken = await refreshAccessToken()
  }

  // Refresh failed or there is no valid refresh token.
  if (!newAccessToken) {
    clearAuthSession()
    throw new Error('Session expired. Please log in again.')
  }

  // Retry the original request using the new access token.
  headers.set('Authorization', `Bearer ${newAccessToken}`)

  response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  // If the retry is also unauthorized, end the session.
  if (response.status === 401) {
    clearAuthSession()
    throw new Error('Session expired. Please log in again.')
  }

  return response
}