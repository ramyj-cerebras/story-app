import { Hono } from "hono"
import { zValidator } from "@hono/zod-validator"
import { z } from "zod"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { query, queryOne } from "../utils/database"
import type { User } from "../types"

const auth = new Hono()

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

auth.post("/register", zValidator("json", registerSchema), async (c) => {
  const { email, password } = c.req.valid("json")

  const existingUser = await queryOne("SELECT id FROM users WHERE email = $1", [email])
  if (existingUser) {
    return c.json({ error: "Email already registered" }, 400)
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await queryOne<User>(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, story_limit, stories_created, created_at",
    [email, hashedPassword],
  )

  if (!user) {
    return c.json({ error: "Failed to create user" }, 500)
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "7d" })

  return c.json({ user, token })
})

auth.post("/login", zValidator("json", registerSchema), async (c) => {
  const { email, password } = c.req.valid("json")

  const user = await queryOne<any>("SELECT * FROM users WHERE email = $1", [email])

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return c.json({ error: "Invalid credentials" }, 401)
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "7d" })

  const { password_hash, ...userWithoutPassword } = user

  return c.json({ user: userWithoutPassword, token })
})

export default auth
