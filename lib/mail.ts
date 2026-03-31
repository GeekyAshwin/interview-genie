export async function sendResetEmail(email: string, resetLink: string) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`Password reset for ${email}: ${resetLink}`);
    }
    return;
  }

  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? "Interview Genie <no-reply@example.com>",
    to: email,
    subject: "Reset your Interview Genie password",
    html: `<p>Use the link below to reset your password.</p><p><a href="${resetLink}">${resetLink}</a></p>`
  });
}
