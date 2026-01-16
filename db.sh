#!/bin/bash

# Database Helper Script for Story App

export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"

DB_NAME="storyapp"
DB_USER="storyapp"
DB_PASSWORD="storyapp_password"
DB_HOST="localhost"
DB_PORT="5432"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

case "$1" in
    start)
        echo -e "${BLUE}Starting PostgreSQL...${NC}"
        brew services start postgresql@16
        echo -e "${GREEN}✓ PostgreSQL started${NC}"
        ;;

    stop)
        echo -e "${BLUE}Stopping PostgreSQL...${NC}"
        brew services stop postgresql@16
        echo -e "${GREEN}✓ PostgreSQL stopped${NC}"
        ;;

    restart)
        echo -e "${BLUE}Restarting PostgreSQL...${NC}"
        brew services restart postgresql@16
        echo -e "${GREEN}✓ PostgreSQL restarted${NC}"
        ;;

    status)
        echo -e "${BLUE}PostgreSQL Status:${NC}"
        brew services list | grep postgresql
        ;;

    connect)
        echo -e "${BLUE}Connecting to database...${NC}"
        psql -U $DB_USER -d $DB_NAME
        ;;

    reset)
        echo -e "${YELLOW}⚠️  This will delete all data!${NC}"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            echo -e "${BLUE}Dropping database...${NC}"
            psql postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
            echo -e "${BLUE}Creating database...${NC}"
            psql postgres -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"
            echo -e "${BLUE}Running migrations...${NC}"
            psql -U $DB_USER -d $DB_NAME -f backend/src/migrations/001_initial_schema.sql
            echo -e "${GREEN}✓ Database reset complete${NC}"
        else
            echo "Cancelled"
        fi
        ;;

    migrate)
        echo -e "${BLUE}Running migrations...${NC}"
        psql -U $DB_USER -d $DB_NAME -f backend/src/migrations/001_initial_schema.sql
        echo -e "${GREEN}✓ Migrations complete${NC}"
        ;;

    seed)
        echo -e "${BLUE}Seeding test data...${NC}"
        psql -U $DB_USER -d $DB_NAME << 'EOSQL'
-- Insert test user
INSERT INTO users (email, password_hash, story_limit, stories_created)
VALUES ('test@example.com', '$2a$10$abcdefghijklmnopqrstuvwxyz', 10, 0)
ON CONFLICT (email) DO NOTHING;

-- Insert test character
INSERT INTO characters (user_id, name, species, appearance, personality_traits)
SELECT id, 'Luna', 'Cat', 'A small white cat with bright blue eyes and a fluffy tail', ARRAY['brave', 'curious', 'friendly']
FROM users WHERE email = 'test@example.com'
ON CONFLICT DO NOTHING;

EOSQL
        echo -e "${GREEN}✓ Test data seeded${NC}"
        echo -e "${YELLOW}Test user: test@example.com${NC}"
        ;;

    info)
        echo -e "${BLUE}Database Information:${NC}"
        echo "Database: $DB_NAME"
        echo "User: $DB_USER"
        echo "Host: $DB_HOST"
        echo "Port: $DB_PORT"
        echo ""
        echo "Connection String:"
        echo "postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"
        ;;

    tables)
        echo -e "${BLUE}Database Tables:${NC}"
        psql -U $DB_USER -d $DB_NAME -c "\dt"
        ;;

    *)
        echo "Story App Database Helper"
        echo ""
        echo "Usage: ./db.sh [command]"
        echo ""
        echo "Commands:"
        echo "  start    - Start PostgreSQL service"
        echo "  stop     - Stop PostgreSQL service"
        echo "  restart  - Restart PostgreSQL service"
        echo "  status   - Check PostgreSQL status"
        echo "  connect  - Connect to database with psql"
        echo "  reset    - Drop and recreate database (WARNING: deletes all data)"
        echo "  migrate  - Run database migrations"
        echo "  seed     - Insert test data"
        echo "  info     - Show database connection information"
        echo "  tables   - List all tables"
        echo ""
        echo "Examples:"
        echo "  ./db.sh start"
        echo "  ./db.sh connect"
        echo "  ./db.sh seed"
        ;;
esac