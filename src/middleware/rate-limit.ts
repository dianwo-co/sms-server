import type { Response } from 'express'
import { getRateLimitMessage, rateLimit } from '../lib/rate-limit'
import { fail } from '../lib/response'

export interface RateLimitRule {
  identifier: string
  limit: number
  window?: number
}

export const applyRateLimit = async (res: Response, rules: RateLimitRule[]) => {
  for (const rule of rules) {
    const result = await rateLimit(rule.identifier, rule.limit, rule.window)
    if (!result.success) {
      const retryAfter =
        result.reset > 0 ? Math.max(1, result.reset - Math.floor(Date.now() / 1000)) : 60
      fail(res, 429, getRateLimitMessage(result.reset), {
        'Retry-After': String(retryAfter),
      })
      return false
    }
  }
  return true
}
