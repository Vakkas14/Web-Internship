import asyncHandler from 'express-async-handler';
import { configured, db } from '../config/db.js';
import { announcement, data, list, one } from '../utils/data.js';

const save = async (req, res, status, target = null) => {
  const { title, message, type, isActive } = req.body;
  const row = await data(req.db.rpc('save_announcement', {
    target, headline: title ?? null, body: message ?? null, kind: type ?? null, active: isActive ?? null,
  }).single());
  res.status(status).json(announcement(row));
};

export const getActiveAnnouncement = asyncHandler(async (req, res) => {
  const row = configured ? await data(db().from('announcements').select().eq('is_active', true).maybeSingle()) : null;
  res.json(announcement(row));
});
export const getAnnouncements = asyncHandler(async (req, res) => {
  res.json((await list(req.db.from('announcements').select().order('created_at', { ascending: false }).order('id'))).map(announcement));
});
export const createAnnouncement = asyncHandler((req, res) => save(req, res, 201));
export const updateAnnouncement = asyncHandler((req, res) => save(req, res, 200, req.params.id));
export const deleteAnnouncement = asyncHandler(async (req, res) => {
  await one(req.db.from('announcements').delete().eq('id', req.params.id).select('id'), 'Announcement');
  res.json({ message: 'Announcement removed' });
});
