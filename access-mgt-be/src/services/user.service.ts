import { prisma } from "../lib/prisma";
import { signToken } from "../util/jwtUtil";
import { hashPassword, verifyPassword } from "../util/password";

export async function _createUser(email: string, password: string) {
  const hashedPassword = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, password: hashedPassword },
  });
  return user;
}

export async function _loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    throw new Error("User not found");
  }
  const isPasswordValid = await verifyPassword(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  const { password: _, ...userWithoutPassword } = user;
  const token = signToken({ userId: user.id, email: user.email });
  return { token, user: userWithoutPassword };
}