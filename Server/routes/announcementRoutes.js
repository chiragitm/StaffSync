
import express from 'express'
import {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
} from '../controllers/announcementController.js'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(authenticate)

router.post('/', authorizeRoles('HR'), createAnnouncement)
router.get('/', getAnnouncements)
router.get('/:id', getAnnouncementById)

export default router
