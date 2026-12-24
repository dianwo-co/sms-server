import type { Request } from 'express'

export const getBody = (req: Request): Record<string, unknown> => {
  const body = req.body && typeof req.body === 'object' ? req.body : {}
  return body as Record<string, unknown>
}

export const readString = (body: Record<string, unknown>, keys: string[]): string => {
  for (const key of keys) {
    const value = body[key]
    if (typeof value === 'string') {
      return value.trim()
    }
  }
  return ''
}
