# Builds and runs the Gaon Ghar app (in "Gaon Ghar/gaon-ghar-Home") on Railway or any Docker host.
# Railway finds this file at the root of the repo and uses it automatically.

# ---- 1. Build the website (the React pages) ----
FROM node:24-slim AS build
WORKDIR /app
# The folder name has a space, so COPY needs the ["from", "to"] form.
COPY ["Gaon Ghar/gaon-ghar-Home/package.json", "./"]
RUN npm install --no-audit --no-fund
COPY ["Gaon Ghar/gaon-ghar-Home/", "./"]
RUN npm run build

# ---- 2. Run the server ----
# The server only uses Node's built-in modules (including node:sqlite), so no npm packages are
# needed here. The local data/ folder is not copied: the live site starts with an empty database.
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/server.cjs /app/auth.cjs /app/db.cjs ./
COPY --from=build /app/dist ./dist
# Runs as root on purpose: Railway mounts volumes as root, so another user couldn't write the database.
# Railway sets PORT; the server listens on it.
CMD ["node", "server.cjs"]
