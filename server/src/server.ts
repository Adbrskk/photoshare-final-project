import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import connectDB from './config/db';
import { seedDatabase, fixBrokenPostImages, syncActivityNotifications } from './config/seed';
import Message from './models/Message';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import postRoutes from './routes/postRoutes';
import likeRoutes from './routes/likeRoutes';
import commentRoutes from './routes/commentRoutes';
import searchRoutes from './routes/searchRoutes';
import followRoutes from './routes/followRoutes';
import notificationRoutes from './routes/notificationRoutes';
import messageRoutes from './routes/messageRoutes';

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/follow', followRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);

// socket.io для чату
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('no token'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
    (socket as any).userId = decoded.id;
    next();
  } catch {
    next(new Error('invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = (socket as any).userId;
  socket.join(userId);

  socket.on('message', async (data: { receiverId: string; text: string }) => {
    const msg = await Message.create({
      sender: userId,
      receiver: data.receiverId,
      text: data.text,
    });

    const populated = await Message.findById(msg._id)
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar');

    io.to(data.receiverId).emit('message', populated);
    socket.emit('message', populated);
  });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await seedDatabase();
  await fixBrokenPostImages();
  await syncActivityNotifications();

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start();
