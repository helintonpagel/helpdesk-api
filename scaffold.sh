#!/usr/bin/env bash
set -euo pipefail

PROJECTS_DIR="$(xdg-user-dir PROJECTS 2>/dev/null || true)"

if [[ -z "$PROJECTS_DIR" || "$PROJECTS_DIR" == "$HOME" || ! -d "$PROJECTS_DIR" ]]; then
  printf 'Error: XDG PROJECTS directory is not configured or does not exist.\n' >&2
  exit 1
fi

PROJECT_NAME="helpdesk-api"
PROJECT_PATH="$PROJECTS_DIR/$PROJECT_NAME"
PROJECT_DESC="API REST para gerenciamento e acompanhamento de chamados de suporte técnico interno."

ENTITIES=(
  Category
  Requester
  Technician
  Ticket
)

readonly PROJECT_NAME PROJECT_PATH PROJECT_DESC ENTITIES

if [[ -d "$PROJECT_PATH" ]]; then
  printf 'Warning: directory "%s" already exists.\n' "$PROJECT_PATH" >&2
elif [[ -e "$PROJECT_PATH" ]]; then
  printf 'Error: path "%s" already exists and is not a directory.\n' "$PROJECT_PATH" >&2
  exit 1
else
  mkdir -p "$PROJECT_PATH"
fi

cd "$PROJECT_PATH"

# git init

npm init -y >/dev/null

npm pkg set \
  "name=$PROJECT_NAME" \
  "version=1.0.0" \
  "description=$PROJECT_DESC" \
  "author=Hélinton Pagel" \
  "type=module" \
  "main=server.js" \
  "scripts.test=node --test" \
  "scripts.start=node server.js" \
  "scripts.dev=node --watch server.js"
npm pkg set --json "private=true"
npm pkg delete keywords

printf 'Installing dependencies...\n'
npm install cors dotenv express helmet mysql2

printf 'Sorting package.json...\n'
npx --yes sort-package-json

mkdir -p \
  database \
  src/{config,controllers,errors,middlewares,models,mappers,repositories,routers,services,utils} \
  requests

touch server.js README.md
touch database/{helpdesk.sql,helpdesk_seed.sql}
touch src/app.js
touch src/config/{myPool.js,env.js}
touch src/errors/{AppError.js,BadRequestError.js,NotFoundError.js,ConflictError.js}
touch src/middlewares/errorHandler.js
touch src/routers/index.js

for entity in "${ENTITIES[@]}"; do
  touch \
    "src/models/${entity}.js" \
    "src/mappers/${entity}Mapper.js" \
    "src/repositories/${entity}Repository.js" \
    "src/services/${entity}Service.js" \
    "src/controllers/${entity}Controller.js" \
    "src/routers/${entity,,}Router.js"
done

if [[ ! -e .gitignore ]]; then
  cat > .gitignore <<'EOF'
node_modules/
.env
coverage/
*.log
EOF
fi

if [[ ! -e .env.example ]]; then
  cat > .env.example <<'EOF'
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=
DB_PASS=
DB_NAME=helpdesk_db
EOF
fi

if [[ ! -e .env ]]; then
  cp .env.example .env
fi

printf 'Project "%s" successfully configured at %s!\n' "$PROJECT_NAME" "$PROJECT_PATH"
