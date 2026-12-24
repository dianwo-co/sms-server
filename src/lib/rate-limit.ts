import { getRedisClient } from './cache'

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

const memoryCounters = new Map<string, { count: number; expiresAt: number }>()

const pruneMemoryCounters = (now: number) => {
  if (memoryCounters.size < 10000) {
    return
  }
  for (const [key, record] of memoryCounters) {
    if (record.expiresAt <= now) {
      memoryCounters.delete(key)
    }
  }
}

const memoryRateLimit = (key: string, limit: number, window: number, nowMs: number) => {
  pruneMemoryCounters(nowMs)
  const existing = memoryCounters.get(key)
  const record =
    existing && existing.expiresAt > nowMs
      ? existing
      : { count: 0, expiresAt: nowMs + window * 1000 }
  record.count += 1
  memoryCounters.set(key, record)
  const reset = Math.ceil(record.expiresAt / 1000)
  return {
    success: record.count <= limit,
    limit,
    remaining: Math.max(0, limit - record.count),
    reset,
  }
}

export const getRateLimitMessage = (reset: number) => {
  const minutes = Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60_000))
  return `请求频繁，请${minutes}分钟后稍后再试`
}

export const rateLimit = async (
  identifier: string,
  limit: number,
  window = 60
): Promise<RateLimitResult> => {
  const nowMs = Date.now()
  const redis = getRedisClient()
  if (!redis) {
    return memoryRateLimit(identifier, limit, window, nowMs)
  }

  const now = Math.floor(nowMs / 1000)
  const windowStart = now - (now % window)
  const key = `phone-server:ratelimit:${identifier}:${windowStart}`

  try {
    const current = await redis.incr(key)
    if (current === 1) {
      await redis.expire(key, window)
    }

    const remaining = Math.max(0, limit - current)
    const reset = windowStart + window

    return {
      success: current <= limit,
      limit,
      remaining,
      reset,
    }
  } catch (error) {
    console.error('[rate-limit] redis error', error)
    return memoryRateLimit(identifier, limit, window, nowMs)
  }
}
