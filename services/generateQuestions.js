const OpenAI = require('openai');

let client;
function getClient() {
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

/**
 * Generate `count` multiple-choice questions from material text via OpenAI.
 * Returns array of {question, options[4], answerIndex}.
 */
async function generateQuestions(materialText, count = 100) {
  const chunk = (materialText || '').slice(0, 6000);

  const sys = `Anda adalah generator soal pilihan ganda. Buat tepat ${count} soal dari materi yang diberikan. Output HANYA JSON valid: {"questions":[{"question":string,"options":[string,string,string,string],"answerIndex":0|1|2|3}]}. Tidak boleh ada teks lain. answerIndex adalah index jawaban benar di array options.`;

  const user = `MATERI:\n"""${chunk}"""\n\nBuat ${count} soal pilihan ganda (4 opsi A-D). Pastikan jawaban benar tersebar merata di index 0-3. Output JSON saja.`;

  const resp = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
    temperature: 0.5,
    response_format: { type: 'json_object' }
  });

  const raw = resp.choices?.[0]?.message?.content || '{}';
  let parsed;
  try { parsed = JSON.parse(raw); }
  catch (e) { throw new Error('Respons AI bukan JSON valid: ' + String(raw).slice(0, 200)); }

  let qs = parsed.questions || parsed;
  if (!Array.isArray(qs)) throw new Error('Format soal tidak valid');

  qs = qs
    .filter(q => q && typeof q.question === 'string' && Array.isArray(q.options))
    .map(q => {
      const options = (q.options || []).slice(0, 4).map(String);
      while (options.length < 4) options.push(' ');
      let ai = Number(q.answerIndex);
      if (!Number.isInteger(ai) || ai < 0 || ai > 3) ai = 0;
      return { question: String(q.question), options, answerIndex: ai };
    });

  return qs;
}

module.exports = { generateQuestions };
