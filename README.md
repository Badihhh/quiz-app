# Quiz App - Generator Soal Pilihan Ganda

Aplikasi web (Express + MongoDB + EJS) yang:
- Mengunggah materi (file PDF/TXT atau teks), lalu membangkitkan 100 soal pilihan ganda via OpenAI API.
- Setiap user yang login & memilih materi langsung mengerjakan 10 soal acak dari materi tersebut.
- Penilaian: benar +10, salah -5.
- Timer 15 menit (auto-submit saat habis).
- Laporan nilai per user per materi tersimpan di MongoDB.

## Prasyarat
- Node.js 18+
- MongoDB berjalan (default: `mongodb://127.0.0.1:27017/quizapp`)

## Menjalankan
1. `npm install`
2. Atur file `.env`:
   - `OPENAI_API_KEY`, `MONGODB_URI`, `SESSION_SECRET`, `PORT`
3. `npm start`
4. Buka http://localhost:3000

## Catatan Keamanan
- API key disimpan di file `.env` (di-gitignore). **Segera revoke key yang pernah dibagikan di chat lalu buat yang baru.**
- Password user disimpan plaintext (demo). Ganti dengan bcrypt sebelum produksi.

## Struktur
- `models/` - User, Materi (questions), Result
- `routes/` - auth, materi (upload+generate), quiz (10 acak+timer), report
- `services/generateQuestions.js` - panggilan OpenAI
- `views/` - EJS
