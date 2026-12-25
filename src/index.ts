import 'dotenv/config'
import { createApp } from './app'
import { getPort } from './config'

const app = createApp()
const port = getPort()

app.listen(port, () => {
  console.log(`phone server is running at http://localhost:${port}`, {
    tokenConfigured: Boolean(process.env.TOKEN?.trim()),
    smsConfigured: Boolean(
      process.env.ALIBABA_CLOUD_ACCESS_KEY_ID?.trim() &&
        process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET?.trim()
    ),
  })
})
