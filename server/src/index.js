import express from 'express';
import cors from 'cors';
import { createServer } from "node:http";
import { Server } from 'socket.io';
import apiRouter from './routers/api.js';
import { appendObjectToBoard, deleteObjectFromBoard, getObjectsForBoard, updateObjectInBoard, testDb } from './db.js';

const port = process.env.PORT || 8080;
const app = express();
const server = createServer(app);

const io = new Server(server);

// // ★ここでSocket.IO用のCORS設定を追加
// const io = new Server(server, {
//   cors: {
//     origin: process.env.NODE_ENV === 'development' ? 'http://localhost:8080' : false,
//     credentials: true,
//   }
// });

// // CORS 設定 (HTTP用)
// app.use(cors({
//   origin: process.env.NODE_ENV === 'development' ? 'http://localhost:8080' : false,  // 本番時はfalseで制限
//   credentials: true
// }));

// 静的ファイル提供 (クライアントのビルド出力)
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send('Hello from Express server !');
});

// API ルーターの使用
app.use('/api', apiRouter);

// Socket.IO の接続処理
io.on('connection', (socket) => {
  console.log('a user connected: ', socket.id);

  socket.on('disconnect', () => {
    console.log('user disconnected: ', socket.id);
  });

  socket.on('join room', (room) => {
    socket.join(room);
    console.log(`socket ${socket.id} joined room ${room}`);
    getObjectsForBoard(room).then(objects => {
      io.to(socket.id).emit("initial_objects", objects);
    });
  });

  socket.on('new_object', (room, id, obj) => {
    console.log(`new_object from ${socket.id} (room: ${room}) (id: ${id})`);
    console.log(`object data: `, obj);
    // 新しいオブジェクト情報を全クライアントに送信
    io.to(room).emit("new_object", id, obj);
    appendObjectToBoard(room, id, obj).catch(err => {
        console.error('Error appending object to board:', err);
    });
  });

  socket.on('update_object', (room, id, obj) => {
    console.log(`update_object from ${socket.id} (room: ${room}) (id: ${id})`);
    io.to(room).emit("update_object", id, obj);
    updateObjectInBoard(room, id, obj).catch(err => {
        console.error('Error updating object in board:', err);
    });
  });

  socket.on('delete_object', (room, id) => {
    console.log(`delete_object from ${socket.id} (room: ${room}) (id: ${id})`);
    // オブジェクト削除情報を全クライアントに送信
    io.to(room).emit("delete_object", id);
    deleteObjectFromBoard(room, id).catch(err => {
        console.error('Error deleting object from board:', err);
    });
  });
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});