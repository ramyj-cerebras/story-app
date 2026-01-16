import { config } from "dotenv"
import { resolve } from "path"
import { Hono } from "hono"
import { serve } from "@hono/node-server"
import { cors } from "hono/cors"
import { logger } from "hono/logger"
import auth from "./routes/auth"
import characters from "./routes/characters"
import stories from "./routes/stories"
import analytics from "./routes/analytics"

const envPath = resolve(process.cwd(), "..", ".env")
console.log("Loading .env from:", envPath)
config({ path: envPath })

console.log("DATABASE_URL:", process.env.DATABASE_URL)

const app = new Hono()

app.use("*", cors())
app.use("*", logger())

app.route("/auth", auth)
app.route("/characters", characters)
app.route("/stories", stories)
app.route("/analytics", analytics)

app.get("/", (c) => {
  return c.json({ message: "Story App API" })
})

app.get("/health", (c) => {
  return c.json({ status: "ok" })
})

const port = parseInt(process.env.PORT || "3001")

console.log(`Server starting on port ${port}`)

serve({
  port,
  fetch: app.fetch,
})

export default app
