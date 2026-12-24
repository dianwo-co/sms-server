import Credential from '@alicloud/credentials'
import Dypnsapi, * as $Dypnsapi20170525 from '@alicloud/dypnsapi20170525'
import { Config } from '@alicloud/openapi-client'
import { RuntimeOptions } from '@alicloud/tea-util'
import { getSmsConfig } from '../config'

export interface SmsResult {
  success: boolean
  message?: string
  code?: string
  requestId?: string
  data?: unknown
}

const resolveAccessKey = () => {
  const accessKeyId =
    process.env.ALIBABA_CLOUD_ACCESS_KEY_ID ||
    process.env.ALIYUN_ACCESS_KEY_ID ||
    process.env.ALI_OSS_ACCESS_KEY_ID ||
    ''
  const accessKeySecret =
    process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET ||
    process.env.ALIYUN_ACCESS_KEY_SECRET ||
    process.env.ALI_OSS_ACCESS_SECRET ||
    ''
  return { accessKeyId, accessKeySecret }
}

let client: Dypnsapi | null = null

export const getSmsClient = (): Dypnsapi => {
  if (!client) {
    const CredentialCon = (Credential as any).default || Credential
    const DypnsapiCon: any = (Dypnsapi as any).default || Dypnsapi
    const { accessKeyId, accessKeySecret } = resolveAccessKey()
    const credential =
      accessKeyId && accessKeySecret
        ? new CredentialCon({
            type: 'access_key',
            accessKeyId,
            accessKeySecret,
          })
        : new CredentialCon()
    const config = new Config({
      credential,
      endpoint: process.env.SMS_ENDPOINT || 'dypnsapi.aliyuncs.com',
    })
    client = new DypnsapiCon(config)
  }
  return client!
}

export class SmsProvider {
  async sendSMS(phoneNumber: string, code?: string): Promise<SmsResult> {
    const { signName, templateCode, codeLength } = getSmsConfig()
    const request = new $Dypnsapi20170525.SendSmsVerifyCodeRequest({
      phoneNumber,
      signName,
      templateCode,
      templateParam: '{"code":"##code##","min":"5"}',
      codeLength,
    })

    try {
      const response = await getSmsClient().sendSmsVerifyCode(request)
      if (response.body?.code === 'OK') {
        return {
          success: true,
          message: 'Verification code sent successfully',
          requestId: response.body.requestId,
        }
      }
      return {
        success: false,
        code: response.body?.code,
        message: response.body?.message,
      }
    } catch (error: any) {
      return {
        success: false,
        message: error?.message || 'Internal Server Error',
      }
    }
  }

  async checkSMS(phoneNumber: string, verifyCode: string): Promise<SmsResult> {
    const request = new $Dypnsapi20170525.CheckSmsVerifyCodeRequest({
      phoneNumber: phoneNumber.replace(/^\+86/, ''),
      verifyCode,
    })
    const runtime = new RuntimeOptions({})
    try {
      const response = await getSmsClient().checkSmsVerifyCodeWithOptions(request, runtime)
      if (response.body?.code === 'OK') {
        return { success: true, data: response.body }
      }
      return {
        success: false,
        message: response.body?.message,
        code: response.body?.code,
      }
    } catch (error: any) {
      return {
        success: false,
        message: error?.message,
      }
    }
  }
}

export const smsProvider = new SmsProvider()
