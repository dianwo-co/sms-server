export const PHONE_REG = /^1[3-9]\d{9}$/
export const OTP_CODE_LENGTH = 6
export const CODE_REG = new RegExp(`^\\d{${OTP_CODE_LENGTH}}$`)

export const getPort = () => {
  const port = Number.parseInt(process.env.PORT || '9899', 10)
  return Number.isNaN(port) ? 9899 : port
}

export const getSmsConfig = () => {
  return {
    signName: process.env.SMS_SIGN_NAME || '恒创联众',
    templateCode: process.env.SMS_TEMPLATE_CODE || '100001',
    codeLength: OTP_CODE_LENGTH,
  }
}
