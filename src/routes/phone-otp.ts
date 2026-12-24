import { Router } from 'express'
import { CODE_REG, PHONE_REG } from '../config'
import { getClientIp } from '../lib/ip'
import { getBody, readString } from '../lib/request'
import { fail, success } from '../lib/response'
import { smsProvider } from '../lib/sms'
import { applyRateLimit } from '../middleware/rate-limit'

const router = Router()

router.post('/send', async (req, res) => {
  const body = getBody(req)
  const phoneNumber = readString(body, ['phone_number', 'phoneNumber'])
  if (!PHONE_REG.test(phoneNumber)) {
    return fail(res, 400, '请输入正确的手机号')
  }

  const allowed = await applyRateLimit(res, [
    { identifier: `phone-otp:send:ip:${getClientIp(req)}`, limit: 5 },
    { identifier: `phone-otp:send:phone:${phoneNumber}`, limit: 1, window: 60 },
  ])
  if (!allowed) {
    return
  }

  const result = await smsProvider.sendSMS(phoneNumber)
  if (!result.success) {
    console.error('[phone-otp] send failed', {
      phoneNumber: phoneNumber.slice(0, 3) + '****' + phoneNumber.slice(-4),
      code: result.code,
      message: result.message,
    })
    return fail(res, 500, '验证码发送失败，请稍后重试')
  }

  return success(res)
})

router.post('/check', async (req, res) => {
  const body = getBody(req)
  const phoneNumber = readString(body, ['phone_number', 'phoneNumber'])
  const otp = readString(body, ['otp', 'code'])

  if (!PHONE_REG.test(phoneNumber)) {
    return fail(res, 400, '请输入正确的手机号')
  }
  if (!CODE_REG.test(otp)) {
    return fail(res, 400, '请输入6位验证码')
  }

  const allowed = await applyRateLimit(res, [
    { identifier: `phone-otp:check:ip:${getClientIp(req)}`, limit: 30 },
    { identifier: `phone-otp:check:phone:${phoneNumber}`, limit: 10 },
  ])
  if (!allowed) {
    return
  }

  const result = await smsProvider.checkSMS(phoneNumber, otp)
  if (!result.success) {
    if (result.code && result.code !== 'OK') {
      console.warn('[phone-otp] check rejected', { code: result.code, message: result.message })
    }
    return fail(res, 409, '验证码错误或已过期')
  }

  return success(res)
})

export default router
