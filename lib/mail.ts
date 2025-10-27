import nodemailer from 'nodemailer'

const smtpHost = process.env.SMTP_HOST || ''
const smtpPort = Number(process.env.SMTP_PORT || 0)
const smtpUser = process.env.SMTP_USER || ''
const smtpPass = process.env.SMTP_PASS || ''

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort || 587,
  secure: false,
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
})

export async function sendVerificationEmail(to: string, code: string) {
  const from = 'no-reply@gloxad-academy.local'
  const subject = 'Your Gloxad verification code'
  const text = `Your verification code is: ${code}. It expires in 15 minutes.`
  const html = `<p>Your verification code is:</p><p style="font-size:20px;font-weight:700;letter-spacing:4px">${code}</p><p>This code expires in 15 minutes.</p>`

  await transporter.sendMail({ from, to, subject, text, html })
}


