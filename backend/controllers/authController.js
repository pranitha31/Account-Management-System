import bcrypt from 'bcryptjs';
import { supabase } from '../config/supabaseClient.js';
import { generateToken } from '../utils/generateToken.js';

const DEFAULT_BALANCE = 10000;

export const signup = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  const { data: existingUser, error: existingError } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (existingError && existingError.code !== 'PGRST116') {
    return res.status(500).json({ message: 'Database error', error: existingError });
  }

  if (existingUser) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const { data, error } = await supabase
    .from('users')
    .insert({ name, email, password: hashedPassword, balance: DEFAULT_BALANCE })
    .single();

  if (error) {
    console.error('Supabase signup insert error:', error);
    return res.status(500).json({ message: 'Signup failed', error });
  }

  if (!data) {
    console.error('Supabase signup insert returned no data');
    return res.status(500).json({ message: 'Signup succeeded but user record was not returned. Check Supabase RLS/policies and table configuration.' });
  }

  const token = generateToken(data);
  res.status(201).json({ token, user: { id: data.id, name: data.name, email: data.email, balance: data.balance } });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = generateToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, balance: user.balance } });
};
