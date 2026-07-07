require('dotenv').config();
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const path = require('path');

const { router: authRoutes, requireLogin } = require('./routes/auth');
const materiRoutes = require('./routes/materi');
const quizRoutes = require('./routes/quiz');
const reportRoutes = require('./routes/report');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }
}));

// Share user info to all views
app.use((req, res, next) => {
  res.locals.user = req.session.userId ? { id: req.session.userId, name: req.session.userName } : null;
  next();
});

app.use('/', authRoutes);
app.use('/materi', materiRoutes);
app.use('/quiz', quizRoutes);
app.use('/report', reportRoutes);

app.get('/', requireLogin, (req, res) => res.redirect('/materi'));

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log('Server: http://localhost:' + PORT));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
