FROM node:22-bookworm

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash \
    ca-certificates \
    git \
    && rm -rf /var/lib/apt/lists/*

COPY . /app

ARG TARGET_REF=""
RUN rm -rf /app/.git && \
    git init && \
    git branch -m main && \
    git add -A && \
    git -c user.email="agent@local" -c user.name="Agent" commit -m "Initialize repository snapshot" && \
    if [ -n "$TARGET_REF" ]; then \
      git checkout "$TARGET_REF"; \
    fi && \
    git rev-parse --is-inside-work-tree

RUN if [ -f package-lock.json ] || [ -f package.json ]; then \
      npm ci --ignore-scripts || npm install --ignore-scripts; \
    fi

EXPOSE 5173

CMD ["sh", "-c", "npx concurrently \"vite --host 0.0.0.0 --port 5173\" \"npx tsx src/services/server/index.ts\""]
