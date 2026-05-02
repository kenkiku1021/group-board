FROM node:24-bookworm

WORKDIR /app

# 依存関係を先にコピーしてキャッシュ活用
COPY package*.json ./
RUN npm install

# ソースコピー
COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev"]