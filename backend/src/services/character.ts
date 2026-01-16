import { query, queryOne } from "../utils/database"
import type { Character, CreateCharacterInput } from "../types"

export class CharacterService {
  async createCharacter(input: CreateCharacterInput): Promise<Character> {
    const character = await queryOne<Character>(
      `INSERT INTO characters (user_id, name, species, appearance, personality_traits)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.userId, input.name, input.species, input.appearance, input.personalityTraits],
    )

    if (!character) {
      throw new Error("Failed to create character")
    }

    return character
  }

  async getCharacter(characterId: string, userId: string): Promise<Character | null> {
    return await queryOne<Character>("SELECT * FROM characters WHERE id = $1 AND user_id = $2", [characterId, userId])
  }

  async getUserCharacters(userId: string): Promise<Character[]> {
    return await query<Character>("SELECT * FROM characters WHERE user_id = $1 ORDER BY created_at DESC", [userId])
  }
}
