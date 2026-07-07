const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true }, // plaintext untuk demo; ganti bcrypt di produksi
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
