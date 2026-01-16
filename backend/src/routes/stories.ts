import { Hono } from "hono"
import { zValidator } from "@hono/zod-validator"
import { z } from "zod"
import { StoryService } from "../services/story"
import { authMiddleware } from "../middleware/auth"
import { LLMService } from "../services/llm"
import { ImageService } from "../services/image"
import { THEMES, IMAGE_STYLES } from "../types"

const stories = new Hono()

const createStorySchema = z.object({
  characterId: z.string().uuid(),
  theme: z.enum(THEMES),
  place: z.string().min(1),
  scenario: z.string().min(1),
  imageStyle: z.enum(IMAGE_STYLES).default("frog-and-toad"),
})

stories.use(authMiddleware)

stories.post("/", zValidator("json", createStorySchema), async (c) => {
  const userId = c.get("userId" as never) as string
  const input = c.req.valid("json")

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const story = await storyService.createStory({
    userId,
    ...input,
  })

  return c.json({ story })
})

stories.get("/", async (c) => {
  const userId = c.get("userId" as never) as string

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const stories = await storyService.getUserStories(userId)

  return c.json({ stories })
})

stories.get("/:id", async (c) => {
  const userId = c.get("userId" as never) as string
  const storyId = c.req.param("id")

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const story = await storyService.getStory(storyId, userId)

  if (!story) {
    return c.json({ error: "Story not found" }, 404)
  }

  return c.json({ story })
})

stories.get("/:id/pages", async (c) => {
  const userId = c.get("userId" as never) as string
  const storyId = c.req.param("id")

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const pages = await storyService.getStoryPages(storyId, userId)

  return c.json({ pages })
})

stories.post("/:id/accept-page", async (c) => {
  const userId = c.get("userId" as never) as string
  const storyId = c.req.param("id")
  const { pageNumber, choice } = await c.req.json()

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const page = await storyService.acceptPage(storyId, pageNumber, choice)

  return c.json({ page })
})

stories.post("/:id/rewrite-page", async (c) => {
  const userId = c.get("userId" as never) as string
  const storyId = c.req.param("id")
  const { pageNumber } = await c.req.json()

  const llmService = new LLMService(process.env.CEREBRAS_API_KEY!)
  const imageService = new ImageService(process.env.OPENAI_API_KEY!)
  const storyService = new StoryService(llmService, imageService)

  const page = await storyService.rewritePage(storyId, pageNumber)

  return c.json({ page })
})

export default stories
