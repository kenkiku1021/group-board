# マルチステージビルド: クライアントビルド
FROM node:24-bookworm AS client-build
WORKDIR /client
COPY client/package*.json ./
RUN npm install
COPY client/ .
RUN npm run build

# サーバービルド
FROM node:24-bookworm
WORKDIR /app
COPY server/package*.json ./
RUN npm install --production
COPY server/ .
# クライアントのビルド出力をサーバーのpublicディレクトリにコピー
COPY --from=client-build /client/dist ./public
EXPOSE 8080
CMD ["npm", "start"]