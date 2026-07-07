const express = require('express');
const router = express.Router();
const User = require('../models/User');

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect('/login');
  next();
}

router.get('/register', (req, res) => res.render('register', { error: null }));

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.render('register', { error: 'Email sudah terdaftar' });
    const user = await User.create({ name, email, password });
    req.session.userId = user._id;
    req.session.userName = user.name;
    res.redirect('/');
  } catch (e) {
    res.render('register', { error: e.message });
  }
});

router.get('/login', (req, res) => res.render('login', { error: null }));

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || user.password !== password) {
    return res.render('login', { error: 'Email atau password salah' });
  }
  req.session.userId = user._id;
  req.session.userName = user.name;
  res.redirect('/');
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = { router, requireLogin };
