const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const { createServer } = require('http');
const { Server } = require('socket.io');
const setupSoulSyncSockets = require('./sockets/soulsync.socket');

// Load env vars
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for all files
  },
  fileFilter: (req, file, cb) => {
    // Allow images, documents, and audio files
    if (
      file.mimetype.startsWith('image/') ||
      file.mimetype.startsWith('audio/') ||
      file.mimetype.startsWith('video/') ||
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/msword' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.mimetype === 'application/vnd.ms-powerpoint' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
      file.mimetype === 'text/plain'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'), false);
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Make multer available in routes
app.use((req, res, next) => {
  req.upload = upload;
  req.io = io;
  next();
});

// Basic Route
app.get('/', (req, res) => {
  res.send('SLIITNEX API is running...');
});

// Defined Routes (to be imported)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/notifications', require('./routes/notifications'));

// Module Stubs
app.use('/api/unimart', require('./routes/unimart'));
app.use('/api/marketplace', require('./routes/marketplace'));
app.use('/api/synergy', require('./routes/synergy'));
app.use('/api/soulsync', require('./routes/soulsync'));

// Modular Socket Initialization
setupSoulSyncSockets(io);

// Database connection
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sliitnex')
  .then(async () => {
    console.log('MongoDB Connected');
    
    // Fix Review collection - cleanup and rebuild indexes
    try {
      const Review = require('./models/Review');
      
      // Update any reviews with null/undefined cartItemIndex to 0
      const updateResult = await Review.collection.updateMany(
        { cartItemIndex: null },
        { $set: { cartItemIndex: 0 } }
      );
      if (updateResult.modifiedCount > 0) {
        console.log(`✓ Updated ${updateResult.modifiedCount} reviews with null cartItemIndex`);
      }
      
      // Drop conflicting indexes
      await Review.collection.dropIndexes().catch(err => {
        if (err.code !== 27) { // Err code 27 means there are no indexes
          console.log('Note: Could not drop old indexes, continuing...');
        }
      });
      
      // Recreate the correct indexes
      await Review.collection.createIndex({ bookingId: 1, itemId: 1, cartItemIndex: 1 }, { unique: true });
      await Review.collection.createIndex({ itemId: 1 });
      await Review.collection.createIndex({ userId: 1 });
      
      console.log('✓ Review collection fixed and indexes rebuilt');
    } catch (indexErr) {
      console.error('Error fixing Review collection:', indexErr.message);
    }
    
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
