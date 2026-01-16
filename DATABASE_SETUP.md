# 🗄️ Database Setup Guide

## ✅ Database Successfully Created!

Your PostgreSQL database has been set up and is ready to use.

### Database Details

- **Database Name:** `storyapp`
- **Username:** `storyapp`
- **Password:** `storyapp_password`
- **Host:** `localhost`
- **Port:** `5432`

### Connection String

```
postgresql://storyapp:storyapp_password@localhost:5432/storyapp
```

### Tables Created

✅ `users` - User accounts and authentication
✅ `characters` - Character profiles
✅ `stories` - Story metadata
✅ `story_pages` - Individual story pages
✅ `analytics` - Usage analytics

## 🚀 Quick Start

### 1. Update Your Environment Variables

Edit `.env.local` and add your API keys:

```bash
cd /Users/ramyj/cerebras-code-cli/packages/story-app
```

Edit `.env.local`:

```env
DATABASE_URL=postgresql://storyapp:storyapp_password@localhost:5432/storyapp
CEREBRAS_API_KEY=your_actual_cerebras_key_here
OPENAI_API_KEY=your_actual_openai_key_here
JWT_SECRET=generate-a-secure-random-string-here
PORT=3001
VITE_API_URL=http://localhost:3001
```

### 2. Generate a Secure JWT Secret

```bash
openssl rand -base64 32
```

Copy the output and use it as your `JWT_SECRET`.

### 3. Start the Application

```bash
# Make sure PostgreSQL is running
./db.sh start

# Start the app
bun run dev
```

## 🛠️ Database Management

Use the included `db.sh` script for common database operations:

```bash
# Start PostgreSQL
./db.sh start

# Stop PostgreSQL
./db.sh stop

# Check status
./db.sh status

# Connect to database
./db.sh connect

# Reset database (deletes all data)
./db.sh reset

# Run migrations
./db.sh migrate

# Seed test data
./db.sh seed

# Show database info
./db.sh info

# List tables
./db.sh tables
```

## 📝 Manual Database Operations

### Connect to Database

```bash
export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
psql -U storyapp -d storyapp
```

### Run SQL Commands

```bash
psql -U storyapp -d storyapp -c "SELECT * FROM users;"
```

### Import SQL File

```bash
psql -U storyapp -d storyapp -f your_file.sql
```

### Export Database

```bash
pg_dump -U storyapp storyapp > backup.sql
```

### Import Backup

```bash
psql -U storyapp storyapp < backup.sql
```

## 🔍 Common Queries

### Check All Users

```sql
SELECT id, email, story_limit, stories_created, created_at FROM users;
```

### Check All Stories

```sql
SELECT id, theme, place, status, current_page, created_at FROM stories;
```

### Check Story Pages

```sql
SELECT story_id, page_number, is_accepted, created_at FROM story_pages ORDER BY page_number;
```

### Check Analytics

```sql
SELECT event_type, COUNT(*) as count FROM analytics GROUP BY event_type;
```

## 🐛 Troubleshooting

### PostgreSQL Not Running

```bash
# Check status
./db.sh status

# Start PostgreSQL
./db.sh start

# Or manually
brew services start postgresql@16
```

### Connection Refused

```bash
# Make sure PostgreSQL is running
brew services list | grep postgresql

# Check if port 5432 is available
lsof -i :5432
```

### Permission Denied

```bash
# Make sure you're using the correct user
psql -U storyapp -d storyapp

# Or connect as postgres superuser
psql postgres
```

### Database Doesn't Exist

```bash
# Recreate database
./db.sh reset

# Or manually
psql postgres -c "DROP DATABASE IF EXISTS storyapp;"
psql postgres -c "CREATE DATABASE storyapp OWNER storyapp;"
psql -U storyapp -d storyapp -f backend/src/migrations/001_initial_schema.sql
```

### Reset Everything

If you need to completely reset the database:

```bash
# Stop PostgreSQL
./db.sh stop

# Remove data directory (WARNING: deletes all data)
rm -rf /opt/homebrew/var/postgresql@16

# Reinitialize database
initdb --locale=en_US.UTF-8 -E UTF-8 /opt/homebrew/var/postgresql@16

# Start PostgreSQL
./db.sh start

# Recreate database and user
psql postgres -c "CREATE USER storyapp WITH PASSWORD 'storyapp_password';"
psql postgres -c "CREATE DATABASE storyapp OWNER storyapp;"

# Run migrations
./db.sh migrate
```

## 📊 Database Schema

### Users Table

```sql
- id (UUID, Primary Key)
- email (VARCHAR, Unique)
- password_hash (VARCHAR)
- story_limit (INTEGER, Default: 3)
- stories_created (INTEGER, Default: 0)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Characters Table

```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users)
- name (VARCHAR)
- species (VARCHAR)
- appearance (TEXT)
- personality_traits (TEXT[])
- created_at (TIMESTAMP)
```

### Stories Table

```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users)
- character_id (UUID, Foreign Key → characters)
- theme (VARCHAR)
- place (VARCHAR)
- scenario (TEXT)
- image_style (VARCHAR)
- status (VARCHAR: 'in_progress' | 'completed')
- current_page (INTEGER)
- total_pages (INTEGER, Default: 12)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Story Pages Table

```sql
- id (UUID, Primary Key)
- story_id (UUID, Foreign Key → stories)
- page_number (INTEGER)
- content (TEXT)
- image_url (TEXT)
- choices (JSONB)
- user_choice (TEXT)
- is_accepted (BOOLEAN, Default: false)
- created_at (TIMESTAMP)
```

### Analytics Table

```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → users)
- event_type (VARCHAR)
- event_data (JSONB)
- created_at (TIMESTAMP)
```

## 🔐 Security Notes

1. **Change Default Password**: The default password `storyapp_password` is for development only. Change it for production.

2. **Use Environment Variables**: Never commit `.env` files with real credentials.

3. **Regular Backups**: Set up automated backups for production databases.

4. **Connection Security**: Use SSL for production database connections.

5. **User Permissions**: Create separate users with minimal required permissions.

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [psql Commands](https://www.postgresql.org/docs/current/app-psql.html)
- [Database Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)

## ✅ Next Steps

1. ✅ PostgreSQL installed
2. ✅ Database created
3. ✅ User created
4. ✅ Migrations run
5. ⏭️ Add API keys to `.env.local`
6. ⏭️ Generate JWT secret
7. ⏭️ Start the application

Your database is ready! 🎉
