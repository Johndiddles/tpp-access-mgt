import jwt from 'jsonwebtoken';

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

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
};