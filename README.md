# 📚 Story Co-Writer

A fun, interactive storytelling application for children (ages 4-8) where users co-write stories with AI! This app extends the classic "choose-your-own-adventure" concept with modern AI assistance.

## ✨ Features

- **AI-Powered Storytelling**: Co-write stories with an AI author that generates age-appropriate content
- **Interactive Choices**: Choose from 2 AI-generated options or write your own custom ideas
- **Character Creation**: Design unique characters with names, species, appearance, and personality traits
- **Beautiful Illustrations**: AI-generated images in multiple styles (Frog & Toad, Watercolor, Cartoon)
- **Story Progression**: 12-page stories with satisfying conclusions
- **Rewrite Capability**: Don't like a page? Rewrite it before accepting!
- **User Accounts**: Save stories and characters for later use
- **Story Limits**: Free tier with 3 stories per user
- **Mobile-First Design**: Beautiful, responsive interface optimized for all devices

## 🏗️ Architecture

### Tech Stack

**Backend:**

- Node.js + TypeScript
- Hono (web framework)
- PostgreSQL (database)
- Cerebras AI (LLM provider)
- OpenAI DALL-E 3 (image generation)
- JWT authentication
- bcryptjs (password hashing)

**Frontend:**

- React 18
- TypeScript
- Vite (build tool)
- React Router (routing)
- Axios (HTTP client)
- Mobile-first responsive design

### Project Structure

```
packages/story-app/
├── backend/
│   ├── src/
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth middleware
│   │   ├── utils/           # Database utilities
│   │   ├── types/           # TypeScript types
│   │   └── migrations/      # Database migrations
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API services
│   │   ├── types/           # TypeScript types
│   │   └── styles/          # CSS styles
│   └── package.json
└── .env.example
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and Bun
- PostgreSQL 14+
- Cerebras AI API key
- OpenAI API key

### Installation

1. **Clone the repository and navigate to the story-app directory:**

   ```bash
   cd packages/story-app
   ```

2. **Install dependencies:**

   ```bash
   bun install
   ```

3. **Set up environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:

   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/storyapp
   CEREBRAS_API_KEY=your_cerebras_api_key
   OPENAI_API_KEY=your_openai_api_key
   JWT_SECRET=your_secure_jwt_secret
   PORT=3001
   VITE_API_URL=http://localhost:3001
   ```

4. **Set up the database:**

   ```bash
   # Create database
   createdb storyapp

   # Run migrations
   psql -d storyapp -f backend/src/migrations/001_initial_schema.sql
   ```

5. **Start the development servers:**

   ```bash
   # Start both backend and frontend
   bun run dev

   # Or start individually:
   bun run dev:backend    # Backend on http://localhost:3001
   bun run dev:frontend   # Frontend on http://localhost:3000
   ```

6. **Open your browser:**
   Navigate to `http://localhost:3000` to start using the app!

## 📖 Usage Guide

### Creating a Character

1. Click "New Character" in the navigation
2. Enter your character's name, species, and appearance
3. Add personality traits (e.g., brave, curious, kind)
4. Click "Create Character"

### Starting a Story

1. Click "New Story" in the navigation
2. Select your character
3. Choose a theme (Adventure, Friendship, Mystery, Fantasy, Nature)
4. Enter the story's setting and starting scenario
5. Select an illustration style
6. Click "Start Writing!"

### Writing Your Story

1. Read the AI-generated page
2. View the accompanying illustration
3. Choose from the 2 provided options OR write your own custom idea
4. If you don't like the page, click "Rewrite This Page"
5. Once satisfied, click "Accept & Continue"
6. Repeat until you reach page 12 for a satisfying conclusion!

## 🔧 API Endpoints

### Authentication

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login with email/password

### Characters

- `GET /characters` - List user's characters
- `POST /characters` - Create a new character
- `GET /characters/:id` - Get a specific character

### Stories

- `GET /stories` - List user's stories
- `POST /stories` - Create a new story
- `GET /stories/:id` - Get a specific story
- `GET /stories/:id/pages` - Get all pages of a story
- `POST /stories/:id/accept-page` - Accept a page and generate next
- `POST /stories/:id/rewrite-page` - Rewrite a page

### Analytics

- `GET /analytics` - Get user analytics
- `GET /analytics/global` - Get global statistics

## 💰 Cost Considerations

**Per Story (12 pages):**

- LLM (Cerebras): ~$0.0012
- Images (DALL-E 3): ~$0.48
- **Total: ~$0.50 per story**

**Optimization Strategies:**

- Cache generated images
- Use cheaper image models for drafts
- Implement story limits per user

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected API routes
- Input validation with Zod
- SQL injection prevention with parameterized queries
- CORS configuration

## 🎨 Customization

### Adding New Themes

Edit `backend/src/types/index.ts` and `frontend/src/types/index.ts`:

```typescript
export const THEMES = [
  "adventure",
  "friendship",
  "mystery",
  "fantasy",
  "nature",
  "your-new-theme", // Add here
] as const
```

### Adding New Image Styles

Edit the same files:

```typescript
export const IMAGE_STYLES = [
  "frog-and-toad",
  "watercolor",
  "cartoon",
  "your-new-style", // Add here
] as const
```

Then update the `buildImagePrompt` method in `backend/src/services/image.ts`.

## 🧪 Testing

```bash
# Run backend tests
cd backend
bun test

# Run frontend tests
cd frontend
bun test
```

## 📦 Building for Production

```bash
# Build backend
cd backend
bun run build

# Build frontend
cd frontend
bun run build
```

## 🚢 Deployment

### Backend (Vercel/Node.js)

1. Set environment variables in your hosting platform
2. Deploy the backend build output
3. Ensure PostgreSQL database is accessible

### Frontend (Vercel)

1. Set `VITE_API_URL` to your production backend URL
2. Deploy with Vercel CLI or GitHub integration

### Database

Use a managed PostgreSQL service like:

- Supabase
- Neon
- AWS RDS
- Railway

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Cerebras AI for LLM services
- OpenAI for image generation
- The "Frog and Toad" book series for illustration style inspiration

## 📞 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Made with ❤️ for young storytellers everywhere!
