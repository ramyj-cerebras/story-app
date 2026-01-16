import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { storyAPI } from "../services/api"
import { Story, StoryPage } from "../types"

export default function StoryReader() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [story, setStory] = useState<Story | null>(null)
  const [pages, setPages] = useState<StoryPage[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadStory()
  }, [id])

  const loadStory = async () => {
    try {
      const [storyRes, pagesRes] = await Promise.all([storyAPI.get(id!), storyAPI.getPages(id!)])
      setStory(storyRes.data.story)
      setPages(pagesRes.data.pages)
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load story")
    } finally {
      setLoading(false)
    }
  }

  const handleChoice = async (choice: string) => {
    setActionLoading(true)
    setError("")

    try {
      const currentPage = pages[pages.length - 1]
      const res = await storyAPI.acceptPage(id!, currentPage.page_number, choice)

      if (res.data.page) {
        setPages([...pages, res.data.page])
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to accept page")
    } finally {
      setActionLoading(false)
    }
  }

  const handleRewrite = async () => {
    if (!confirm("Are you sure you want to rewrite this page?")) return

    setActionLoading(true)
    setError("")

    try {
      const currentPage = pages[pages.length - 1]
      const res = await storyAPI.rewritePage(id!, currentPage.page_number)

      const newPages = [...pages]
      newPages[newPages.length - 1] = res.data.page
      setPages(newPages)
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to rewrite page")
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading your story...</div>
  }

  if (!story) {
    return <div className="error">Story not found</div>
  }

  const currentPage = pages[pages.length - 1]
  const isCompleted = story.status === "completed"

  return (
    <div className="story-reader">
      <div className="story-header">
        <button onClick={() => navigate("/")} className="btn-back">
          ← Back to Dashboard
        </button>
        <div className="story-info">
          <h1>{story.theme.charAt(0).toUpperCase() + story.theme.slice(1)} Story</h1>
          <p className="story-meta">
            📍 {story.place} • Page {currentPage.page_number} of {isCompleted ? "Complete" : story.total_pages}
          </p>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="story-pages">
        {pages.map((page, index) => (
          <div key={page.id} className={`story-page ${index === pages.length - 1 ? "current" : ""}`}>
            <div className="page-number">Page {page.page_number}</div>
            {page.image_url && <img src={page.image_url} alt="Story illustration" className="story-image" />}
            <p className="story-content">{page.content}</p>

            {page.user_choice && (
              <div className="user-choice">
                <strong>You chose:</strong> {page.user_choice}
              </div>
            )}
          </div>
        ))}
      </div>

      {!isCompleted && currentPage && !currentPage.is_accepted && (
        <div className="story-actions">
          <button onClick={handleRewrite} disabled={actionLoading} className="btn-secondary">
            ✏️ Rewrite This Page
          </button>
        </div>
      )}

      {!isCompleted &&
        currentPage &&
        !currentPage.is_accepted &&
        currentPage.choices &&
        currentPage.choices.length > 0 && (
          <div className="story-choices">
            <h3>What should happen next?</h3>
            <div className="choices-grid">
              {currentPage.choices.map((choice, index) => (
                <button
                  key={index}
                  onClick={() => handleChoice(choice)}
                  disabled={actionLoading}
                  className="btn-choice"
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>
        )}

      {isCompleted && (
        <div className="story-complete">
          <h2>🎉 The End!</h2>
          <p>You've completed your story!</p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      )}
    </div>
  )
}
