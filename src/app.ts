import cors from 'cors'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import { fail, success } from './lib/response'
import { tokenMiddleware } from './middleware/token'
import phoneOtpRouter from './routes/phone-otp'

export const createApp = () => {
  const app = express()
  app.use((req, res, next) => {
    const startedAt = Date.now()
    res.on('finish', () => {
      console.log(
        `[http] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`
      )
    })
    next()
  })
  app.use(express.json({ limit: '100kb' }))
  app.use(cors())

  app.get('/healthz', (_, res) => {
    success(res)
  })

  app.use('/api/v0', tokenMiddleware)
  app.use('/api/v0/auth/phone-otp', phoneOtpRouter)

  app.use((_, res) => {
    fail(res, 404, 'NOT_FOUND')
  })

  app.use(
    (
      error: any,
      _req: Request,
      res: Response,
      _next: NextFunction
    ) => {
      if (error?.type === 'entity.parse.failed') {
        fail(res, 400, 'BAD_REQUEST')
        return
      }
      console.error('[server] unhandled error', error)
      fail(res, 500, 'INTERNAL_SERVER_ERROR')
    }
  )

  return app
}
