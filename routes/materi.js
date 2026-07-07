const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const Materi = require('../models/Materi');
const Result = require('../models/Result');
const { generateQuestions } = require('../services/generateQuestions');
const { requireLogin } = require('./auth');

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(__dirname, '..', 'uploads');
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
  }),
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.use(requireLogin);

// Daftar materi + form upload
router.get('/', async (req, res) => {
  const materis = await Materi.find().sort({ createdAt: -1 }).lean();
  res.render('materi_list', { materis });
});

router.post('/', upload.single('file'), async (req, res) => {
  const title = req.body.title;
  let text = req.body.text || '';
  try {
    if (req.file) {
      const ext = path.extname(req.file.originalname).toLowerCase();
      const buf = fs.readFileSync(req.file.path);
      if (ext === '.pdf') {
        const data = await pdf(buf);
        text = (text + '\n' + (data.text || '')).trim();
      } else {
        text = (text + '\n' + buf.toString('utf8')).trim();
      }
    }
    if (!text) return res.status(400).send('Materi kosong. Unggah file atau isi teks.');

    const questions = await generateQuestions(text, 100);
    if (questions.length < 10) throw new Error('Soal yang dihasilkan terlalu sedikit');

    const materi = await Materi.create({
      title,
      contentText: text.slice(0, 20000),
      questions,
      owner: req.session.userId
    });
    res.redirect('/materi/' + materi._id);
  } catch (e) {
    res.status(500).send('Gagal membuat soal: ' + e.message);
  }
});

router.get('/:id', async (req, res) => {
  const materi = await Materi.findById(req.params.id).lean();
  if (!materi) return res.status(404).send('Materi tidak ditemukan');
  res.render('materi_detail', { materi });
});

module.exports = router;
