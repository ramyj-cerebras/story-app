#!/bin/bash

# Story App Setup Script
# This script helps you set up the Story Co-Writer application

set -e

echo "📚 Story Co-Writer Setup"
echo "========================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "✓ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env and add your API keys:"
    echo "   - DATABASE_URL (PostgreSQL connection string)"
    echo "   - CEREBRAS_API_KEY (for LLM)"
    echo "   - OPENAI_API_KEY (for image generation)"
    echo "   - JWT_SECRET (generate a secure random string)"
    echo ""
    read -p "Press Enter after you've updated .env..."
else
    echo "✓ .env file already exists"
fi

# Install dependencies
echo ""
echo "Installing dependencies..."
bun install
echo "✓ Dependencies installed"

# Check if database exists
echo ""
echo "Checking database setup..."
if command -v psql &> /dev/null; then
    echo "PostgreSQL found. Would you like to set up the database now? (y/n)"
    read -r setup_db
    
    if [ "$setup_db" = "y" ]; then
        # Read database URL from .env
        source .env
        
        # Extract database name from URL
        DB_NAME=$(echo $DATABASE_URL | sed 's/.*\///')
        
        echo "Creating database '$DB_NAME'..."
        createdb $DB_NAME 2>/dev/null || echo "Database may already exist"
        
        echo "Running migrations..."
        psql $DATABASE_URL -f backend/src/migrations/001_initial_schema.sql
        echo "✓ Database setup complete"
    fi
else
    echo "⚠️  PostgreSQL not found. Please set up your database manually."
    echo "   Run: psql <your_database_url> -f backend/src/migrations/001_initial_schema.sql"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the application:"
echo "  bun run dev          # Start both backend and frontend"
echo "  bun run dev:backend  # Start backend only (port 3001)"
echo "  bun run dev:frontend # Start frontend only (port 3000)"
echo ""
echo "Then open http://localhost:3000 in your browser!"
echo ""
echo "For more information, see README.md"