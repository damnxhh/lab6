require('dotenv').config(); 
const express = require('express');
const Mailjet = require('node-mailjet');
const app = express();

const mailjet = Mailjet.apiConnect(
  process.env.MJ_APIKEY_PUBLIC,
  process.env.MJ_APIKEY_PRIVATE
);

app.use(express.json()); 
app.use(express.static('public')); 

app.post('/api/contact', async (req, res) => {
  // ДОДАЛИ phone В ЦЕЙ РЯДОК:
  const { name, phone, email, subject, message } = req.body;

  // ДОДАЛИ phone У ПЕРЕВІРКУ:
  if (!name || !phone || !email || !subject || !message) {
    return res.status(400).json({ error: 'Будь ласка, заповніть усі поля' });
  }

  try {
    await mailjet.post("send", { version: 'v3.1' }).request({
      Messages: [{
        From: { Email: process.env.EMAIL_TO, Name: "Квіткова Майстерня" },
        To: [{ Email: process.env.EMAIL_TO }],
        Subject: subject,
        TextPart: `Ім'я: ${name}\nТелефон: ${phone}\nEmail: ${email}\n\nПовідомлення/Деталі:\n${message}`
      }]
    });
    res.status(200).json({ success: 'Запит успішно надіслано!' });
  } catch (err) {
    console.error("Помилка Mailjet:", err.statusCode, err.message);
    res.status(500).json({ error: 'Помилка сервера при відправці пошти' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Сервер запущено: http://localhost:${PORT}`));