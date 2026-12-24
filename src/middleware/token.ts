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

const safeEqual = (a: string, b: string) => {
  const left = createHash('sha256').update(a).digest()
  const right = createHash('sha256').update(b).digest()
  return timingSafeEqual(left, right)
}

export const tokenMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const expected = process.env.TOKEN?.trim()
  if (!expected) {
    fail(res, 500, 'TOKEN_NOT_CONFIGURED')
    return
  }

  const actual = readRequestToken(req)
  if (!actual || !safeEqual(actual, expected)) {
    fail(res, 401, 'UNAUTHORIZED')
    return
  }

  next()
}
