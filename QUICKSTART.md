# 🚀 Quick Start Guide

Get the Story Co-Writer app running in 5 minutes!

## Prerequisites

- **Node.js 18+** and **Bun** installed
- **PostgreSQL 14+** running locally or a cloud database
- **Cerebras AI API key** (get it at https://cerebras.ai)
- **OpenAI API key** (get it at https://platform.openai.com)

## Step 1: Clone and Navigate

```bash
cd packages/story-app
```

## Step 2: Install Dependencies

```bash
bun install
```

## Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/storyapp
CEREBRAS_API_KEY=sk-your-cerebras-key
OPENAI_API_KEY=sk-your-openai-key
JWT_SECRET=generate-a-random-secret-string-here
PORT=3001
VITE_API_URL=http://localhost:3001
```

**Generate a JWT secret:**

```bash
openssl rand -base64 32
```

## Step 4: Set Up Database

**Option A: Using the setup script (recommended)**

```bash
./setup.sh
```

**Option B: Manual setup**

```bash
# Create database
createdb storyapp

# Run migrations
psql postgresql://user:password@localhost:5432/storyapp -f backend/src/migrations/001_initial_schema.sql
```

## Step 5: Start the App

```bash
# Start both backend and frontend
bun run dev
```

Or start them separately:

```bash
# Terminal 1: Backend
cd backend && bun run dev

# Terminal 2: Frontend
cd frontend && bun run dev
```

## Step 6: Use the App!

1. Open **http://localhost:3000** in your browser
2. Click **Register** to create an account
3. Create your first character
4. Start writing your story!

## Troubleshooting

### Database Connection Error

**Problem:** `connection refused` or `database does not exist`

**Solution:**

```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS)
brew services start postgresql

# Start PostgreSQL (Linux)
sudo systemctl start postgresql
```

### API Key Errors

**Problem:** `Invalid API key` or `Authentication failed`

**Solution:**

- Verify your API keys are correct in `.env`
- Make sure there are no extra spaces or quotes
- Check your API key has the necessary permissions

### Port Already in Use

**Problem:** `Port 3001 is already in use`

**Solution:**

```bash
# Find what's using the port
lsof -i :3001

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=3002
```

### Frontend Can't Connect to Backend

**Problem:** API calls failing with network errors

**Solution:**

- Ensure backend is running on port 3001
- Check `VITE_API_URL` in `.env` matches backend URL
- Try accessing http://localhost:3001/health - should return `{"status":"ok"}`

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Explore the API endpoints in the documentation
- Customize themes and image styles
- Deploy to production!

## Getting Help

- Check the [README.md](./README.md) for detailed setup
- Review error messages in the terminal
- Ensure all environment variables are set correctly
- Verify database migrations ran successfully

---

Happy storytelling! 📚✨
