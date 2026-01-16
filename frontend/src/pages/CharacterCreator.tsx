import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { characterAPI, storyAPI } from "../services/api"
import { Character, Theme, ImageStyle, THEMES, IMAGE_STYLES } from "../types"

export default function CharacterCreator() {
  const navigate = useNavigate()
  const [characters, setCharacters] = useState<Character[]>([])
  const [formData, setFormData] = useState({
    name: "",
    species: "",
    appearance: "",
    personalityTraits: [] as string[],
  })
  const [traitInput, setTraitInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadCharacters()
  }, [])

  const loadCharacters = async () => {
    try {
      const res = await characterAPI.list()
      setCharacters(res.data.characters)
    } catch (error) {
      console.error("Failed to load characters:", error)
    }
  }

  const addTrait = () => {
    if (traitInput.trim() && !formData.personalityTraits.includes(traitInput.trim())) {
      setFormData({
        ...formData,
        personalityTraits: [...formData.personalityTraits, traitInput.trim()],
      })
      setTraitInput("")
    }
  }

  const removeTrait = (trait: string) => {
    setFormData({
      ...formData,
      personalityTraits: formData.personalityTraits.filter((t) => t !== trait),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (formData.personalityTraits.length === 0) {
      setError("Please add at least one personality trait")
      return
    }

    setLoading(true)

    try {
      await characterAPI.create(formData)
      navigate("/stories/new")
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create character")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="character-creator">
      <h1>Create Your Character 🎭</h1>
      <p className="subtitle">Design a character for your stories</p>

      {characters.length > 0 && (
        <div className="existing-characters">
          <h3>Or choose an existing character:</h3>
          <div className="characters-list">
            {characters.map((character) => (
              <button
                key={character.id}
                onClick={() => navigate("/stories/new", { state: { characterId: character.id } })}
                className="character-select-btn"
              >
                <strong>{character.name}</strong>
                <span>{character.species}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="character-form">
        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label htmlFor="name">Character Name</label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="e.g., Luna the Brave"
          />
        </div>

        <div className="form-group">
          <label htmlFor="species">Species</label>
          <input
            id="species"
            type="text"
            value={formData.species}
            onChange={(e) => setFormData({ ...formData, species: e.target.value })}
            required
            placeholder="e.g., Cat, Dragon, Robot"
          />
        </div>

        <div className="form-group">
          <label htmlFor="appearance">Appearance</label>
          <textarea
            id="appearance"
            value={formData.appearance}
            onChange={(e) => setFormData({ ...formData, appearance: e.target.value })}
            required
            placeholder="Describe what your character looks like..."
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Personality Traits</label>
          <div className="traits-input">
            <input
              type="text"
              value={traitInput}
              onChange={(e) => setTraitInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTrait())}
              placeholder="e.g., brave, curious, kind"
            />
            <button type="button" onClick={addTrait} className="btn-add">
              Add
            </button>
          </div>
          <div className="traits-list">
            {formData.personalityTraits.map((trait) => (
              <span key={trait} className="trait-tag">
                {trait}
                <button type="button" onClick={() => removeTrait(trait)}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Creating..." : "Create Character"}
        </button>
      </form>
    </div>
  )
}
