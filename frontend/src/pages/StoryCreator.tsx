import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { characterAPI, storyAPI } from "../services/api"
import { Character, Theme, ImageStyle, THEMES, IMAGE_STYLES } from "../types"

export default function StoryCreator() {
  const navigate = useNavigate()
  const location = useLocation()
  const [characters, setCharacters] = useState<Character[]>([])
  const [formData, setFormData] = useState({
    characterId: location.state?.characterId || "",
    theme: "adventure" as Theme,
    place: "",
    scenario: "",
    imageStyle: "frog-and-toad" as ImageStyle,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadCharacters()
  }, [])

  const loadCharacters = async () => {
    try {
      const res = await characterAPI.list()
      setCharacters(res.data.characters)

      if (!formData.characterId && res.data.characters.length > 0) {
        setFormData({ ...formData, characterId: res.data.characters[0].id })
      }
    } catch (error) {
      console.error("Failed to load characters:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.characterId) {
      setError("Please create a character first")
      return
    }

    setLoading(true)

    try {
      const res = await storyAPI.create(formData)
      navigate(`/stories/${res.data.story.id}`)
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create story")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="story-creator">
      <h1>Create Your Story ✨</h1>
      <p className="subtitle">Set up your adventure and let the AI help you write!</p>

      {characters.length === 0 ? (
        <div className="no-characters">
          <p>You need to create a character first!</p>
          <button onClick={() => navigate("/characters/new")} className="btn-primary">
            Create Character
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="story-form">
          {error && <div className="error">{error}</div>}

          <div className="form-group">
            <label htmlFor="character">Choose Your Character</label>
            <select
              id="character"
              value={formData.characterId}
              onChange={(e) => setFormData({ ...formData, characterId: e.target.value })}
              required
            >
              {characters.map((character) => (
                <option key={character.id} value={character.id}>
                  {character.name} ({character.species})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="theme">Story Theme</label>
            <select
              id="theme"
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value as Theme })}
              required
            >
              {THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="place">Where does the story take place?</label>
            <input
              id="place"
              type="text"
              value={formData.place}
              onChange={(e) => setFormData({ ...formData, place: e.target.value })}
              required
              placeholder="e.g., A magical forest, A cozy cottage, A space station"
            />
          </div>

          <div className="form-group">
            <label htmlFor="scenario">What's the starting situation?</label>
            <textarea
              id="scenario"
              value={formData.scenario}
              onChange={(e) => setFormData({ ...formData, scenario: e.target.value })}
              required
              placeholder="e.g., Your character finds a mysterious map, Your character wakes up with a special power..."
              rows={4}
            />
          </div>

          <div className="form-group">
            <label htmlFor="imageStyle">Illustration Style</label>
            <select
              id="imageStyle"
              value={formData.imageStyle}
              onChange={(e) => setFormData({ ...formData, imageStyle: e.target.value as ImageStyle })}
              required
            >
              {IMAGE_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style
                    .split("-")
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ")}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Creating Story..." : "Start Writing! 🚀"}
          </button>
        </form>
      )}
    </div>
  )
}
