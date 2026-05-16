export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export function parseLimit(raw: string | null, def = 24): number | ApiError {
  if (raw === null) return def
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1 || n > 100) {
    return {
      code: 'invalid_param',
      message: 'limit must be an integer between 1 and 100.',
      details: { param: 'limit', value: raw },
    }
  }
  return n
}

export function parseOffset(raw: string | null): number | ApiError {
  if (raw === null) return 0
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 0) {
    return {
      code: 'invalid_param',
      message: 'offset must be a non-negative integer.',
      details: { param: 'offset', value: raw },
    }
  }
  return n
}

export function isApiError(v: unknown): v is ApiError {
  return typeof v === 'object' && v !== null && 'code' in v
}
