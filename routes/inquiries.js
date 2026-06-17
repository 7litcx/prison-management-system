const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

router.post('/', async (req, res) => {
    const { from_name, inmate_id, reply_to, category, message } = req.body;

    // Check if EMAIL_USER and EMAIL_PASS are set
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        // Fallback: just log it if credentials aren't set yet
        console.log('Inquiry received (Email not sent because EMAIL_USER/EMAIL_PASS are missing from .env):');
        console.log({ from_name, inmate_id, reply_to, category, message });
        return res.status(200).json({ message: 'Inquiry logged locally' });
    }

    try {
        let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"${from_name}" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, // sending it to the admin's email
            replyTo: reply_to,
            subject: `New ${category} Inquiry from ${from_name}`,
            text: `Hello Admin,

You received a new inquiry from the Prison Management System:

Name: ${from_name}
Email Address: ${reply_to}
Inmate ID: ${inmate_id || 'Not Provided'}
Category: ${category}

Message:
${message}
`
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Email sent successfully' });
    } catch (err) {
        console.error('Email sending error:', err);
        res.status(500).json({ message: 'Failed to send email' });
    }
});

module.exports = router;
