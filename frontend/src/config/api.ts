type ApiEnv = Record<string, string | undefined> & {
    VITE_API_BASE_URL?: string
}

const DEFAULT_API_BASE_URL = '/api'

export const getApiBaseUrl = (env: ApiEnv = import.meta.env): string => {
    const apiBaseUrl = env.VITE_API_BASE_URL?.trim()

    return apiBaseUrl || DEFAULT_API_BASE_URL
}
