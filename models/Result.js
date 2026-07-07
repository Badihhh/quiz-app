const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  materi: { type: mongoose.Schema.Types.ObjectId, ref: 'Materi', required: true, index: true },
  score: { type: Number, required: true }, // +10 benar, -5 salah
  correct: { type: Number, default: 0 },
  wrong: { type: Number, default: 0 },
  total: { type: Number, default: 10 },
  durationSec: { type: Number, default: 0 },
  takenAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', resultSchema);
