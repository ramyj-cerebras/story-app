export interface User {
  id: string
  email: string
  storyLimit: number
  storiesCreated: number
  createdAt: Date
}

export interface Character {
  id: string
  userId: string
  name: string
  species: string
  appearance: string
  personalityTraits: string[]
  createdAt: Date
}

export interface Story {
  id: string
  userId: string
  characterId: string
  theme: string
  place: string
  scenario: string
  imageStyle: string
  status: "in_progress" | "completed"
  currentPage: number
  totalPages: number
  createdAt: Date
  updatedAt: Date
}

export interface StoryPage {
  id: string
  storyId: string
  pageNumber: number
  content: string
  imageUrl: string
  choices: Choice[]
  userChoice?: string
  isAccepted: boolean
  createdAt: Date
}

export interface Choice {
  text: string
}

export interface StoryContext {
  character: {
    name: string
    species: string
    personalityTraits: string[]
  }
  place: string
  theme: string
  previousEvents: string
  currentPage: number
}

export interface CreateStoryInput {
  userId: string
  characterId: string
  theme: string
  place: string
  scenario: string
  imageStyle: string
}

export interface CreateCharacterInput {
  userId: string
  name: string
  species: string
  appearance: string
  personalityTraits: string[]
}

export const THEMES = ["adventure", "friendship", "mystery", "fantasy", "nature"] as const

export const IMAGE_STYLES = ["frog-and-toad", "watercolor", "cartoon"] as const

export type Theme = (typeof THEMES)[number]
export type ImageStyle = (typeof IMAGE_STYLES)[number]
