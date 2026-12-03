import crypto from 'node:crypto';
import { users } from '../data/users.js';
import { ApiError } from './errors.js';

const SECRET = process.env.AUTH_SECRET || 'novastock-secreto-demo';
const TOKEN_TTL = 8 * 60 * 60 * 1000; // 8 horas

const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');

const publicUser = (user) => ({
  username: user.username,
  name: user.name,
  role: user.role,
  initials: user.initials
});

function createToken(user) {
  const payload = {
    sub: user.username,
    name: user.name,
    role: user.role,
    initials: user.initials,
    exp: Date.now() + TOKEN_TTL
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${data}.${sign(data)}`;
}

export function login(username, password) {
  const user = users.find(
    (item) => item.username === String(username).trim() && item.password === password
  );
  if (!user) throw ApiError.unauthorized('Credenciales incorrectas');
  return { user: publicUser(user), token: createToken(user) };
}

export function verifyToken(token) {
  const [data, signature] = String(token).split('.');
  if (!data || !signature) throw ApiError.unauthorized('Token inválido');

  const expected = Buffer.from(sign(data));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
    throw ApiError.unauthorized('Token inválido');
  }

  const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  if (!payload.exp || payload.exp < Date.now()) throw ApiError.unauthorized('Token expirado');
  return payload;
}
