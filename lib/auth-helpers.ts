import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "@/lib/tokens";
import { sendResetEmail } from "@/lib/mail";

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error("An account with that email already exists.");
  }

  const password = await bcrypt.hash(input.password, 12);
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password,
      genieCoins: 50
    }
  });
}

export async function issuePasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return;
  }

  await prisma.passwordResetToken.deleteMany({
    where: { userId: user.id }
  });

  const token = generateSecureToken();
  await prisma.passwordResetToken.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 30)
    }
  });

  const resetLink = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;
  await sendResetEmail(user.email, resetLink);
}

export async function resetPassword(token: string, password: string) {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
    include: { user: true }
  });

  if (!resetToken || resetToken.expiresAt < new Date()) {
    throw new Error("This reset link is invalid or expired.");
  }

  await prisma.user.update({
    where: { id: resetToken.userId },
    data: { password: await bcrypt.hash(password, 12) }
  });

  await prisma.passwordResetToken.delete({
    where: { token }
  });
}
