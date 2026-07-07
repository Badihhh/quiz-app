const express = require('express');
const router = express.Router();
const Materi = require('../models/Materi');
const Result = require('../models/Result');
const { requireLogin } = require('./auth');

const QUIZ_COUNT = 10;
const TIMER_PER_QUIZ_SEC = 15 * 60; // 15 menit untuk 10 soal
const POINT_CORRECT = 10;
const POINT_WRONG = -5;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

router.use(requireLogin);

// Mulai kuis: ambil 10 soal acak dari materi
router.post('/start/:materiId', async (req, res) => {
  const materi = await Materi.findById(req.params.materiId).lean();
  if (!materi) return res.status(404).send('Materi tidak ditemukan');

  const picked = shuffle(materi.questions).slice(0, Math.min(QUIZ_COUNT, materi.questions.length));
  req.session.quiz = {
    materiId: String(materi._id),
    title: materi.title,
    questions: picked,
    startedAt: Date.now(),
    durationSec: TIMER_PER_QUIZ_SEC,
    deadline: Date.now() + TIMER_PER_QUIZ_SEC * 1000
  };
  res.redirect('/quiz/take');
});

router.get('/take', async (req, res) => {
  const quiz = req.session.quiz;
  if (!quiz) return res.redirect('/');
  const remaining = Math.max(0, Math.floor((quiz.deadline - Date.now()) / 1000));
  res.render('quiz_take', { quiz, remaining });
});

router.post('/submit', async (req, res) => {
  const quiz = req.session.quiz;
  if (!quiz) return res.redirect('/');

  const answers = req.body.answers || {};
  let correct = 0, wrong = 0;
  quiz.questions.forEach((q, i) => {
    const a = Number(answers[i]);
    if (Number.isInteger(a) && a === q.answerIndex) correct++;
    else wrong++;
  });

  const score = correct * POINT_CORRECT + wrong * POINT_WRONG;
  const durationSec = Math.floor((Date.now() - quiz.startedAt) / 1000);

  const result = await Result.create({
    user: req.session.userId,
    materi: quiz.materiId,
    score,
    correct,
    wrong,
    total: quiz.questions.length,
    durationSec
  });

  const materi = await Materi.findById(quiz.materiId).lean();
  const review = quiz.questions.map((q, i) => ({
    question: q.question,
    options: q.options,
    answerIndex: q.answerIndex,
    userAnswer: Number(answers[i])
  }));

  delete req.session.quiz;
  res.render('quiz_result', {
    score, correct, wrong, total: quiz.questions.length,
    durationSec, resultId: result._id, title: quiz.title, review
  });
});

module.exports = router;
