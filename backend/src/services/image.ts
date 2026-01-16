import OpenAI from "openai"

export class ImageService {
  private client: OpenAI

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey })
  }

  async generateImage(
    storyContent: string,
    style: string,
    character: { name: string; species: string; appearance: string },
  ): Promise<string> {
    const prompt = this.buildImagePrompt(storyContent, style, character)

    const response = await this.client.images.generate({
      model: "dall-e-3",
      prompt,
      size: "1024x1024",
      quality: "standard",
      n: 1,
    })

    if (!response.data || response.data.length === 0) {
      throw new Error("Failed to generate image")
    }

    return response.data[0].url!
  }

  private buildImagePrompt(
    storyContent: string,
    style: string,
    character: { name: string; species: string; appearance: string },
  ): string {
    const stylePrompts: Record<string, string> = {
      "frog-and-toad":
        'Children\'s book illustration in the style of "Frog and Toad" - simple, sketch-like, warm colors, hand-drawn feel, gentle and friendly',
      watercolor: "Soft watercolor illustration for children's book - pastel colors, dreamy and whimsical",
      cartoon:
        "Bright, colorful cartoon illustration - simple shapes, friendly characters, engaging for young children",
    }

    const stylePrompt = stylePrompts[style] || stylePrompts["frog-and-toad"]
    return `${stylePrompt}.

MAIN CHARACTER: ${character.name} is a ${character.species} with ${character.appearance}. This character must appear in every image.

SCENE: ${storyContent.substring(0, 200)}

IMPORTANT: Always depict ${character.name} consistently with the same ${character.species} appearance and ${character.appearance} features. Do not introduce random characters.`
  }
}
