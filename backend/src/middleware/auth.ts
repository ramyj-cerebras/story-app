import jwt from "jsonwebtoken"
import type { Context, Next } from "hono"

export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization")

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401)
  }

  const token = authHeader.replace("Bearer ", "")

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    c.set("userId" as never, decoded.userId)
    await next()
  } catch (error) {
    return c.json({ error: "Invalid token" }, 401)
  }
}
