const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const healthRoute = require('./routes/health');
const authRoute = require('./routes/auth');
const usersRoute = require('./routes/users');
const communitiesRoute = require('./routes/communities');
const postsRoute = require('./routes/posts');
const questionsRoute = require('./routes/questions');
const resourcesRoute = require('./routes/resources');
const searchRoute = require('./routes/search');
const adminRoute = require('./routes/admin');
const messagesRoute = require('./routes/messages');
const notificationsRoute = require('./routes/notifications');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/health', healthRoute);
app.use('/api/auth', authRoute);
app.use('/api/users', usersRoute);
app.use('/api/communities', communitiesRoute);
app.use('/api/posts', postsRoute);
app.use('/api/questions', questionsRoute);
app.use('/api/resources', resourcesRoute);
app.use('/api/search', searchRoute);
app.use('/api/admin', adminRoute);
app.use('/api/messages', messagesRoute);
app.use('/api/notifications', notificationsRoute);

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Maximum size is 10MB.' });
  }
  if (err.message && err.message.startsWith('Invalid file type')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  const status = err.statusCode || 500;
  res.status(status).json({ success: false, message: err.message || 'Server error' });
});

module.exports = app;
