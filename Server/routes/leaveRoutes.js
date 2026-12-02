
import express from 'express'
import {
  applyLeave,
  getLeaveRequests,
  getLeaveRequestById,
  reviewLeaveRequest,
} from '../controllers/leaveController.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(authenticate)

router.post('/', applyLeave)
router.get('/', getLeaveRequests)
router.get('/:id', getLeaveRequestById)
router.patch('/:id/review', reviewLeaveRequest)

export default router
