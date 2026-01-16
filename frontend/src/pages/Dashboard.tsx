import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { storyAPI, characterAPI } from "../services/api"
import { Story, Character } from "../types"

export default function Dashboard() {
  const [stories, setStories] = useState<Story[]>([])
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [storiesRes, charactersRes] = await Promise.all([storyAPI.list(), characterAPI.list()])
      setStories(storiesRes.data.stories)
      setCharacters(charactersRes.data.characters)
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Your Stories 📖</h1>
        <Link to="/stories/new" className="btn-primary">
          Create New Story
        </Link>
      </div>

      {stories.length === 0 ? (
        <div className="empty-state">
          <p>You haven't created any stories yet!</p>
          <Link to="/stories/new" className="btn-primary">
            Start Your First Story
          </Link>
        </div>
      ) : (
        <div className="stories-grid">
          {stories.map((story) => (
            <Link key={story.id} to={`/stories/${story.id}`} className="story-card">
              <div className="story-card-header">
                <span className={`status ${story.status}`}>
                  {story.status === "completed" ? "✓ Complete" : "In Progress"}
                </span>
                <span className="page-count">
                  Page {story.current_page} of {story.total_pages}
                </span>
              </div>
              <h3>{story.theme.charAt(0).toUpperCase() + story.theme.slice(1)} Story</h3>
              <p className="story-place">📍 {story.place}</p>
              <p className="story-scenario">{story.scenario}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Your Characters 🎭</h2>
          <Link to="/characters/new" className="btn-secondary">
            Create Character
          </Link>
        </div>

        {characters.length === 0 ? (
          <p className="empty-text">No characters yet. Create your first one!</p>
        ) : (
          <div className="characters-grid">
            {characters.map((character) => (
              <div key={character.id} className="character-card">
                <h3>{character.name}</h3>
                <p className="character-species">{character.species}</p>
                <p className="character-traits">{character.personality_traits.join(", ")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
