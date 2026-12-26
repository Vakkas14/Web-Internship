import express from 'express';
import { getActiveAnnouncement, getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcementController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { announcementInput, idParams, validate } from '../middleware/validation.js';

const router = express.Router();
router.route('/').get(protect, admin, getAnnouncements).post(protect, admin, validate(announcementInput), createAnnouncement);
router.get('/active', getActiveAnnouncement);
router.route('/:id')
  .put(protect, admin, validate(idParams, 'params'), validate(announcementInput.partial()), updateAnnouncement)
  .delete(protect, admin, validate(idParams, 'params'), deleteAnnouncement);

export default router;
