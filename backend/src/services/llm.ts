import OpenAI from "openai"
import type { StoryContext } from "../types"

interface LLMProvider {
  generate(prompt: string, options?: any): Promise<string>
}

class CerebrasProvider implements LLMProvider {
  private client: OpenAI

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      baseURL: "https://api.cerebras.ai/v1",
    })
  }

  async generate(prompt: string, options: any = {}): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: "llama-3.3-70b",
      messages: [
        {
          role: "system",
          content:
            "You are a children's story assistant. CRITICAL: Always use the exact character name from the story. Never use generic terms like 'the little rabbit' or 'the character'. Only reference characters, places, and objects that are explicitly mentioned in the story.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.1,
      max_tokens: 500,
      ...options,
    })
    return response.choices[0].message.content || ""
  }
}

export class LLMService {
  private provider: LLMProvider

  constructor(apiKey: string) {
    this.provider = new CerebrasProvider(apiKey)
  }

  async generateStoryPage(context: StoryContext): Promise<{ content: string; choices: string[] }> {
    const content = await this.generateContent(context)
    const choices = await this.generateChoices(content, context)

    return { content, choices }
  }

  async generateConclusion(context: StoryContext): Promise<string> {
    const prompt = this.buildConclusionPrompt(context)
    return await this.provider.generate(prompt)
  }

  private async generateContent(context: StoryContext): Promise<string> {
    const prompt = this.buildStoryPrompt(context)
    return await this.provider.generate(prompt)
  }

  private async generateChoices(content: string, context: StoryContext): Promise<string[]> {
    const prompt = this.buildChoicesPrompt(content, context)
    const response = await this.provider.generate(prompt)
    return this.parseChoices(response, context)
  }

  private buildStoryPrompt(context: StoryContext): string {
    return `You are a children's story author for ages 4-8. Write engaging, simple stories with:
- 4-6 sentences per page
- Simple vocabulary (age-appropriate)
- Positive themes (friendship, bravery, kindness)
- Clear cause-and-effect
- Gentle conflicts resolved positively

Current story context:
- Character: ${context.character.name} who is ${context.character.personalityTraits.join(", ")}
- Species: ${context.character.species}
- Setting: ${context.place}
- Theme: ${context.theme}
- Previous events: ${context.previousEvents}

Write the next page of the story (page ${context.currentPage}/12).`
  }

  private buildChoicesPrompt(content: string, context: StoryContext): string {
    const characterName = context.character.name
    return `STORY:
${content}

CHARACTER: ${characterName}

TASK: Create 2 different options for what ${characterName} should do next.

REQUIREMENTS:
- Each option must be 1-2 sentences
- Each option must include "${characterName}"
- Options must be different from each other
- Options must relate to the story above

FORMAT: Return as a JSON array with 2 strings:
["Option 1", "Option 2"]

Example:
["${characterName} should go left and explore the cave", "${characterName} should go right and follow the river"]

Your response:
`
  }

  private parseChoices(response: string, context: StoryContext): string[] {
    try {
      const parsed = JSON.parse(response)
      if (Array.isArray(parsed) && parsed.length === 2) {
        return parsed
      }
    } catch (e) {
      console.error("Failed to parse choices:", e)
    }
    return [
      `${context.character.name} should continue exploring`,
      `${context.character.name} should take a different path`,
    ]
  }

  private buildConclusionPrompt(context: StoryContext): string {
    return `Write a satisfying conclusion for this children's story (ages 4-8).
The story has reached page 12. Wrap up the story positively with 4-6 sentences.
Character: ${context.character.name}
Theme: ${context.theme}
Story summary: ${context.previousEvents}`
  }
}
