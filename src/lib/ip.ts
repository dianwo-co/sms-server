import type { Request } from 'express'

export const getClientIp = (req: Request): string => {
  const realIp = req.headers['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim()
  }
  const forwarded = req.headers['x-forwarded-for']
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0]!.trim()
  }
  return req.ip || req.socket.remoteAddress || 'unknown'
}
