import jwt from 'jsonwebtoken';

export const generateToken = (user) => {
  if (!user || !user.id || !user.email || !user.name) {
    throw new Error('Invalid user object supplied to generateToken');
  }
  const payload = { id: user.id, email: user.email, name: user.name };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
};
