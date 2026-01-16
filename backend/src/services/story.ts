import { query, queryOne } from "../utils/database"
import { LLMService } from "./llm"
import { ImageService } from "./image"
import type { Story, StoryPage, StoryContext, CreateStoryInput } from "../types"

export class StoryService {
  constructor(
    private llmService: LLMService,
    private imageService: ImageService,
  ) {}

  async createStory(input: CreateStoryInput): Promise<Story> {
    const user = await queryOne("SELECT stories_created, story_limit FROM users WHERE id = $1", [input.userId])

    if (!user) {
      throw new Error("User not found")
    }

    if (user.stories_created >= user.story_limit) {
      throw new Error("Story limit reached")
    }

    const story = await queryOne<Story>(
      `INSERT INTO stories (user_id, character_id, theme, place, scenario, image_style)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [input.userId, input.characterId, input.theme, input.place, input.scenario, input.imageStyle],
    )

    if (!story) {
      throw new Error("Failed to create story")
    }

    await this.generateNextPage(story.id, 1)

    await query("UPDATE users SET stories_created = stories_created + 1 WHERE id = $1", [input.userId])

    return story
  }

  async getStory(storyId: string, userId: string): Promise<Story | null> {
    return await queryOne<Story>("SELECT * FROM stories WHERE id = $1 AND user_id = $2", [storyId, userId])
  }

  async getUserStories(userId: string): Promise<Story[]> {
    return await query<Story>("SELECT * FROM stories WHERE user_id = $1 ORDER BY created_at DESC", [userId])
  }

  async getStoryPages(storyId: string, userId: string): Promise<StoryPage[]> {
    const story = await this.getStory(storyId, userId)
    if (!story) {
      throw new Error("Story not found")
    }

    return await query<StoryPage>("SELECT * FROM story_pages WHERE story_id = $1 ORDER BY page_number", [storyId])
  }

  async generateNextPage(storyId: string, pageNumber: number): Promise<StoryPage> {
    const story = await this.getStoryWithDetails(storyId)

    if (!story) {
      throw new Error("Story not found")
    }

    if (pageNumber > 12) {
      throw new Error("Story cannot exceed 12 pages")
    }

    const context = await this.buildStoryContext(story, pageNumber)
    const pageContent = await this.llmService.generateStoryPage(context)

    const imageUrl = await this.imageService.generateImage(pageContent.content, story.image_style, {
      name: story.name,
      species: story.species,
      appearance: story.appearance,
    })

    const page = await queryOne<StoryPage>(
      `INSERT INTO story_pages (story_id, page_number, content, image_url, choices)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [storyId, pageNumber, pageContent.content, imageUrl, JSON.stringify(pageContent.choices)],
    )

    if (!page) {
      throw new Error("Failed to create page")
    }

    await query("UPDATE stories SET current_page = $1, updated_at = NOW() WHERE id = $2", [pageNumber, storyId])

    return page
  }

  async acceptPage(storyId: string, pageNumber: number, choice?: string): Promise<StoryPage | null> {
    await query(
      `UPDATE story_pages 
       SET is_accepted = true, user_choice = $1 
       WHERE story_id = $2 AND page_number = $3`,
      [choice, storyId, pageNumber],
    )

    if (pageNumber < 12) {
      return await this.generateNextPage(storyId, pageNumber + 1)
    }

    const story = await this.getStoryWithDetails(storyId)
    if (!story) {
      throw new Error("Story not found")
    }

    const conclusion = await this.llmService.generateConclusion(await this.buildStoryContext(story, 12))

    const imageUrl = await this.imageService.generateImage(conclusion, story.image_style, {
      name: story.name,
      species: story.species,
      appearance: story.appearance,
    })

    const finalPage = await queryOne<StoryPage>(
      `INSERT INTO story_pages (story_id, page_number, content, image_url, is_accepted)
       VALUES ($1, 13, $2, $3, true)
       RETURNING *`,
      [storyId, conclusion, imageUrl],
    )

    await query("UPDATE stories SET status = $1, updated_at = NOW() WHERE id = $2", ["completed", storyId])

    return finalPage
  }

  async rewritePage(storyId: string, pageNumber: number): Promise<StoryPage> {
    await query("DELETE FROM story_pages WHERE story_id = $1 AND page_number = $2", [storyId, pageNumber])

    return await this.generateNextPage(storyId, pageNumber)
  }

  private async getStoryWithDetails(storyId: string): Promise<any> {
    return await queryOne(
      `
      SELECT s.*, c.name, c.species, c.appearance, c.personality_traits
      FROM stories s
      JOIN characters c ON s.character_id = c.id
      WHERE s.id = $1
    `,
      [storyId],
    )
  }

  private async buildStoryContext(story: any, currentPage: number): Promise<StoryContext> {
    const previousPages = await query(
      "SELECT content, user_choice FROM story_pages WHERE story_id = $1 AND page_number < $2 ORDER BY page_number",
      [story.id, currentPage],
    )

    const previousEvents = previousPages.map((p: any) => p.content).join(" ")

    return {
      character: {
        name: story.name,
        species: story.species,
        personalityTraits: story.personality_traits,
      },
      place: story.place,
      theme: story.theme,
      previousEvents,
      currentPage,
    }
  }
}
