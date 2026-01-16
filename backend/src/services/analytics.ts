import { query } from "../utils/database"

export class AnalyticsService {
  async trackEvent(userId: string, eventType: string, eventData: any) {
    await query(
      `INSERT INTO analytics (user_id, event_type, event_data)
       VALUES ($1, $2, $3)`,
      [userId, eventType, JSON.stringify(eventData)],
    )
  }

  async getAnalytics(userId: string) {
    return await query(
      `
      SELECT 
        event_type,
        COUNT(*) as count,
        MIN(created_at) as first_occurrence,
        MAX(created_at) as last_occurrence
      FROM analytics
      WHERE user_id = $1
      GROUP BY event_type
    `,
      [userId],
    )
  }

  async getGlobalStats() {
    const stats = await query(
      `
      SELECT 
        COUNT(DISTINCT user_id) as total_users,
        COUNT(DISTINCT id) as total_stories,
        AVG(current_page) as avg_pages_per_story,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_stories
      FROM stories
    `,
      [],
    )

    return stats[0]
  }
}
