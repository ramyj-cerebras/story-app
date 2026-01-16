import { Hono } from "hono"
import { AnalyticsService } from "../services/analytics"
import { authMiddleware } from "../middleware/auth"

const analytics = new Hono()
const analyticsService = new AnalyticsService()

analytics.use(authMiddleware)

analytics.get("/", async (c) => {
  const userId = c.get("userId" as never) as string

  const stats = await analyticsService.getAnalytics(userId)

  return c.json({ stats })
})

analytics.get("/global", async (c) => {
  const stats = await analyticsService.getGlobalStats()

  return c.json({ stats })
})

export default analytics
