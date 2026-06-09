const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const { createServer } = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

const routes = require('./routes/index');

// Inject io into req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api', routes);

// Basic Routes
app.get('/', (req, res) => {
  res.send('Trikarsa API is running');
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('join_table', (tableNumber) => {
    socket.join(`table_${tableNumber}`);
    console.log(`Socket ${socket.id} joined table_${tableNumber}`);
  });

  socket.on('join_kitchen', () => {
    socket.join('kitchen');
    console.log(`Socket ${socket.id} joined kitchen`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
