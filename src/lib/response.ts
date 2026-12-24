import type { Response } from 'express'

export const success = (res: Response, data?: unknown) => {
  return res.json({ code: 0, message: 'ok', ...(data !== undefined ? { data } : {}) })
}

export const fail = (
  res: Response,
  status: number,
  message: string,
  headers?: Record<string, string>
) => {
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value))
  }
  return res.status(status).json({ code: -1, message })
}
