# SoundSpace — ft_transcendence
# `make` builds and starts the whole stack (nginx + backend + postgres) with one command.

DOCKER_COMPOSE ?= docker compose
COMPOSE        = $(DOCKER_COMPOSE) -f docker-compose.yml
DEV_COMPOSE    = $(DOCKER_COMPOSE) -f docker-compose.yml -f docker-compose.dev.yml
LOAD_ENV       = set -a && . ../.env && set +a

all: up

# ---------------------------------------------------------------- production
.env:
	@cp .env.example .env
	@echo ">> Created .env from .env.example. Change the secrets before sharing a deployment."

up: .env
	$(COMPOSE) up -d --build
	@. ./.env; echo ">> SoundSpace is running at https://localhost:$${HTTPS_PORT:-8443}"

build: .env
	$(COMPOSE) build

down:
	$(COMPOSE) down

stop:
	$(COMPOSE) stop

start:
	$(COMPOSE) start

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

re: down all

# Removes containers and locally built images. Keeps volumes (database, uploads, certs).
clean:
	$(COMPOSE) down --rmi local --remove-orphans

# Also deletes volumes: ALL DATABASE DATA, UPLOADED MUSIC AND CERTIFICATES ARE LOST.
fclean:
	$(COMPOSE) down --rmi local --volumes --remove-orphans

# ---------------------------------------------------------------- local development
install:
	cd backend && npm install
	cd frontend && npm install

# Postgres only, published on 127.0.0.1:5432 so the local backend can reach it.
dev-db: .env
	$(DEV_COMPOSE) up -d db

dev-backend: .env
	cd backend && $(LOAD_ENV) && npm run dev

dev-frontend:
	cd frontend && npm run dev

# Create and apply a migration after editing backend/prisma/schema.prisma: make migrate name=add_songs
migrate: .env
	cd backend && $(LOAD_ENV) && npx prisma migrate dev --name $(or $(name),update)

studio: .env
	cd backend && $(LOAD_ENV) && npx prisma studio

help:
	@echo "make / make up   build and start everything (https://localhost:8443 by default)"
	@echo "make down        stop and remove containers"
	@echo "make logs        follow logs of all services"
	@echo "make re          down + up"
	@echo "make clean       remove containers and images (keeps data)"
	@echo "make fclean      remove containers, images AND volumes (data loss)"
	@echo "make install     npm install in backend and frontend"
	@echo "make dev-db      start only postgres for local development"
	@echo "make dev-backend run the backend with hot reload (http://localhost:3000)"
	@echo "make dev-frontend run the Vite dev server (http://localhost:5173)"
	@echo "make migrate name=<n>  create/apply a Prisma migration"
	@echo "make studio      open Prisma Studio"

.PHONY: all up build down stop start logs ps re clean fclean install dev-db dev-backend dev-frontend migrate studio help
