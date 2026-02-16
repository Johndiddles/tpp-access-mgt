import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { User } from '../../generated/prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'a_very_strong_secret_key_only_john_knows';
const EXPIRES_IN = '1h';

interface TokenPayload {
  userId: string;
  email: string;
}

export const signToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: EXPIRES_IN,
    algorithm: 'HS256', 
  });
};

export const verifyToken = async (token: string): Promise<Omit<User, 'password' | 'createdAt' | 'locationId'>> => {
  try {
  const decodedToken = jwt.verify(token, JWT_SECRET) as TokenPayload;

  if (!decodedToken) {
    throw new Error('Invalid token');
  }
  const user = await prisma.user.findUnique({
    where: { id: decodedToken.userId },
    select: {
      id: true,
      email: true,
      role: true,
      managedLocationId: true,
      managedProductId: true,
    },
  });
  if (!user) {
    throw new Error('User not found');
  }
  return user;
} catch (error) {
    throw new Error('Invalid token');
  }
};