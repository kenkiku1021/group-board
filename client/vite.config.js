// client/vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: true, // Dockerコンテナ外からアクセス可能にするために必要
    port: 8080,
    proxy: {
      // Socket.IO用の設定
      '/socket.io': {
        target: 'http://server:3000', // Docker Composeのサービス名を指定
        ws: true,                     // WebSocketを有効にする
        changeOrigin: true            // ホストヘッダーの書き換え
      },
      // API用のパスが必要な場合
      '/api': {
        target: 'http://server:3000',
        changeOrigin: true
      }
    }
  }
})