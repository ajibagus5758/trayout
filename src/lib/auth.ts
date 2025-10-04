// src/lib/auth.ts
import jwt from 'jsonwebtoken'
import type { Secret } from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

// Pastikan SECRET bertipe jwt.Secret, tidak mungkin undefined
const SECRET: Secret = (process.env.JWT_SECRET ?? 'dev-secret-change') as Secret

export type JwtPayload = { sub: string; email: string; role: 'admin' | 'user' }

export function signJwt(payload: JwtPayload): string {
  // payload adalah object → valid untuk jwt.sign
  return jwt.sign(payload, SECRET, { algorithm: 'HS256', expiresIn: '7d' })
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, SECRET) as JwtPayload
  } catch {
    return null
  }
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10)
}
export async function comparePassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash)
}
