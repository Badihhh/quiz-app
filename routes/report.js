const express = require('express');
const router = express.Router();
const Result = require('../models/Result');
const Materi = require('../models/Materi');
const { requireLogin } = require('./auth');

router.use(requireLogin);

// Laporan nilai user yang login pada setiap materi
router.get('/', async (req, res) => {
  const rows = await Result.find({ user: req.session.userId })
    .populate('materi', 'title')
    .sort({ takenAt: -1 })
    .lean();
  res.render('report', { rows });
});

module.exports = router;
