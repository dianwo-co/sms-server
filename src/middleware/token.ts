import { createHash, timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { fail } from '../lib/response'

const readRequestToken = (req: Request): string => {
  const apiToken = req.headers['x-api-token']
  if (typeof apiToken === 'string' && apiToken.trim()) {
    return apiToken.trim()
  }
  return ''
}

const fingerprint = (value: string): string => {
  return createHash('sha256').update(value).digest('hex').slice(0, 8)
}

const safeEqual = (a: string, b: string) => {
  const left = createHash('sha256').update(a).digest()
  const right = createHash('sha256').update(b).digest()
  return timingSafeEqual(left, right)
}

export const tokenMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const expected = process.env.TOKEN?.trim()
  if (!expected) {
    console.error('[auth] TOKEN_NOT_CONFIGURED')
    fail(res, 500, 'TOKEN_NOT_CONFIGURED')
    return
  }

  const actual = readRequestToken(req)
  if (!actual || !safeEqual(actual, expected)) {
    console.warn('[auth] unauthorized', {
      method: req.method,
      path: req.originalUrl,
      hasToken: Boolean(actual),
      expectedFingerprint: fingerprint(expected),
      actualFingerprint: actual ? fingerprint(actual) : null,
    })
    fail(res, 401, 'UNAUTHORIZED')
    return
  }

  console.log('[auth] authorized', {
    method: req.method,
    path: req.originalUrl,
    tokenFingerprint: fingerprint(actual),
  })
  next()
}
