import 'dotenv/config'
import { createApp } from './app'
import { getPort } from './config'

const app = createApp()
const port = getPort()

app.listen(port, () => {
  console.log(`phone server is running at http://localhost:${port}`)
})
