import asyncHandler from 'express-async-handler';
import { adminDb, db, updateOwnAuth } from '../config/db.js';
import { list, one, profile } from '../utils/data.js';
import { HttpError } from '../middleware/errorMiddleware.js';

async function sessionResponse(session) {
  const client = db(session.access_token);
  const row = await one(client.from('profiles').select().eq('id', session.user.id), 'Profile');
  return { ...profile(row), token: session.access_token, refreshToken: session.refresh_token, expiresAt: session.expires_at };
}

function authError(error, fallback, status = 400) {
  if (error.status >= 500) throw new HttpError(502, 'Authentication service is unavailable');
  if (error.status === 429) throw new HttpError(429, 'Too many authentication attempts');
  throw new HttpError(status, fallback || error.message);
}

export const authUser = asyncHandler(async (req, res) => {
  const { data, error } = await db().auth.signInWithPassword(req.body);
  if (error) authError(error, 'Invalid email or password, or email confirmation is pending', 401);
  res.json(await sessionResponse(data.session));
});
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { data, error } = await db().auth.signUp({ email, password, options: { data: { name } } });
  if (error) authError(error);
  if (!data.session) {
    return res.status(202).json({ message: 'Check your email to confirm your account, then sign in.' });
  }
  res.status(201).json(await sessionResponse(data.session));
});
export const refreshSession = asyncHandler(async (req, res) => {
  const { data, error } = await db().auth.refreshSession({ refresh_token: req.body.refreshToken });
  if (error) authError(error, 'Your session has expired. Sign in again.', 401);
  res.json(await sessionResponse(data.session));
});
export const getUserProfile = (req, res) => res.json(req.user);
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  let pendingEmail;
  if (password || (email && email !== req.user.email)) {
    const auth = await updateOwnAuth(req.token, {
      password, email: email !== req.user.email ? email : undefined,
    });
    pendingEmail = auth.new_email || undefined;
  }
  const row = await one(
    (name ? req.db.from('profiles').update({ name }).eq('id', req.user._id).select()
      : req.db.from('profiles').select().eq('id', req.user._id)), 'Profile',
  );
  res.json({ ...profile(row), pendingEmail });
});
export const getUsers = asyncHandler(async (req, res) => {
  res.json((await list(req.db.from('profiles').select().order('name').order('id'))).map(profile));
});
export const getUserById = asyncHandler(async (req, res) => {
  res.json(profile(await one(req.db.from('profiles').select().eq('id', req.params.id), 'User')));
});
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await one(req.db.from('profiles').select().eq('id', req.params.id), 'User');
  if (user.is_admin) throw new HttpError(409, 'Admin accounts cannot be deleted');
  const { error } = await adminDb().auth.admin.deleteUser(user.id);
  if (error) authError(error);
  res.json({ message: 'User removed' });
});
export const updateUser = asyncHandler(async (req, res) => {
  const user = await one(req.db.from('profiles').select().eq('id', req.params.id), 'User');
  const { email, name, isAdmin, isSeller } = req.body;
  if (user.id === req.user._id && isAdmin === false) throw new HttpError(400, 'You cannot remove your own admin access');
  const client = adminDb();
  if (email && email !== user.email) {
    const { error } = await client.auth.admin.updateUserById(user.id, { email });
    if (error) authError(error);
  }
  const row = await one(client.from('profiles').update({
    name: name ?? user.name, is_admin: isAdmin ?? user.is_admin, is_seller: isSeller ?? user.is_seller,
  }).eq('id', user.id).select(), 'User');
  res.json(profile(row));
});
