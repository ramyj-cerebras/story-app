import { Hono } from "hono"
import { zValidator } from "@hono/zod-validator"
import { z } from "zod"
import { CharacterService } from "../services/character"
import { authMiddleware } from "../middleware/auth"

const characters = new Hono()
const characterService = new CharacterService()

const createCharacterSchema = z.object({
  name: z.string().min(1).max(100),
  species: z.string().min(1).max(100),
  appearance: z.string().min(1),
  personalityTraits: z.array(z.string()).min(1),
})

characters.use(authMiddleware)

characters.post("/", zValidator("json", createCharacterSchema), async (c) => {
  const userId = c.get("userId" as never) as string
  const input = c.req.valid("json")

  const character = await characterService.createCharacter({
    userId,
    ...input,
  })

  return c.json({ character })
})

characters.get("/", async (c) => {
  const userId = c.get("userId" as never) as string

  const characters = await characterService.getUserCharacters(userId)

  return c.json({ characters })
})

characters.get("/:id", async (c) => {
  const userId = c.get("userId" as never) as string
  const characterId = c.req.param("id")

  const character = await characterService.getCharacter(characterId, userId)

  if (!character) {
    return c.json({ error: "Character not found" }, 404)
  }

  return c.json({ character })
})

export default characters
