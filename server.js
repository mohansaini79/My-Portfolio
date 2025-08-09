// server.js
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// configure transporter - Gmail (use App Password)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,    // your email
    pass: process.env.EMAIL_PASS     // app password
  }
});

transporter.verify().then(()=> console.log('Nodemailer ready')).catch(err => console.error('Mail error', err));

app.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if(!name || !email || !message) {
    return res.status(400).json({ success:false, message: 'Name, email and message are required.' });
  }

  const mailOptions = {
    from: `"${name}" <${email}>`,
    to: process.env.EMAIL_USER,
    subject: `Portfolio Contact: ${subject || 'No subject'}`,
    text: `You have a new message from your portfolio site\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
  };

  try {
    await transporter.sendMail(mailOptions);
    return res.json({ success:true, message: 'Message sent successfully! I will contact you soon.' });
  } catch (err) {
    console.error('SendMailError:', err);
    return res.status(500).json({ success:false, message: 'Error sending message. Try again later.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log(`Backend listening on ${PORT}`));
