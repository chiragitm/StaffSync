
import express from 'express'

import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAttendance,
} from '../controllers/attendanceController.js'

import {
  authenticate,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Every attendance endpoint requires authentication
router.use(authenticate)

// Employee attendance actions
router.post('/check-in', checkIn)
router.patch('/check-out', checkOut)

// Personal attendance history
router.get('/my', getMyAttendance)

// HR organization-wide / Manager team attendance
router.get('/', getAttendance)

export default router
