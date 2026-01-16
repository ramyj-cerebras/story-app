export interface User {
  id: string
  email: string
  story_limit: number
  stories_created: number
  created_at: string
}

export interface Character {
  id: string
  user_id: string
  name: string
  species: string
  appearance: string
  personality_traits: string[]
  created_at: string
}

export interface Story {
  id: string
  user_id: string
  character_id: string
  theme: string
  place: string
  scenario: string
  image_style: string
  status: "in_progress" | "completed"
  current_page: number
  total_pages: number
  created_at: string
  updated_at: string
}

export interface StoryPage {
  id: string
  story_id: string
  page_number: number
  content: string
  image_url: string
  choices: string[]
  user_choice?: string
  is_accepted: boolean
  created_at: string
}

export const THEMES = ["adventure", "friendship", "mystery", "fantasy", "nature"] as const

export const IMAGE_STYLES = ["frog-and-toad", "watercolor", "cartoon"] as const

export type Theme = (typeof THEMES)[number]
export type ImageStyle = (typeof IMAGE_STYLES)[number]
