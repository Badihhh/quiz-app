const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }], // 4 opsi (A-D)
  answerIndex: { type: Number, required: true, min: 0, max: 3 } // index jawaban benar
}, { _id: false });

const materiSchema = new mongoose.Schema({
  title: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional
  contentText: { type: String }, // teks materi yang diunggah
  questions: [questionSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Materi', materiSchema);
