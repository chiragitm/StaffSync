
import mongoose from 'mongoose'
import { z } from 'zod'
import Attendance from '../models/Attendance.js'
import Employee from '../models/Employee.js'

const TIME_ZONE = 'Asia/Kolkata'

// Get today's calendar date in India, stored as UTC midnight.
const getToday = () => {
  const dateKey = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  return new Date(`${dateKey}T00:00:00.000Z`)
}

const getEmployeeProfile = async (userId) => {
  return Employee.findOne({ userId })
}

// -----------------------------
// EMPLOYEE CHECK-IN
// -----------------------------

export const checkIn = async (req, res) => {
  try {
    if (req.user.role !== 'EMPLOYEE') {
      return res.status(403).json({
        message: 'Only employees can mark their own attendance.',
      })
    }

    const employee = await getEmployeeProfile(req.user.id)

    if (!employee) {
      return res.status(404).json({
        message: 'Employee profile not found.',
      })
    }

    const today = getToday()

    const existingRecord = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    })

    if (existingRecord) {
      return res.status(409).json({
        message: 'Attendance has already been marked today.',
      })
    }

    const attendance = await Attendance.create({
      employeeId: employee._id,
      date: today,
      status: 'PRESENT',
      checkIn: new Date(),
    })

    return res.status(201).json({
      message: 'Check-in successful.',
      attendance,
    })
  } catch (error) {
    console.error('Check-in error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Attendance has already been marked today.',
      })
    }

    return res.status(500).json({
      message: 'Server error during check-in.',
    })
  }
}

// -----------------------------
// EMPLOYEE CHECK-OUT
// -----------------------------

export const checkOut = async (req, res) => {
  try {
    if (req.user.role !== 'EMPLOYEE') {
      return res.status(403).json({
        message: 'Only employees can mark their own attendance.',
      })
    }

    const employee = await getEmployeeProfile(req.user.id)

    if (!employee) {
      return res.status(404).json({
        message: 'Employee profile not found.',
      })
    }

    const today = getToday()

    const attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    })

    if (!attendance) {
      return res.status(404).json({
        message: 'Please check in before checking out.',
      })
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        message: 'You have already checked out today.',
      })
    }

    attendance.checkOut = new Date()
    await attendance.save()

    return res.status(200).json({
      message: 'Check-out successful.',
      attendance,
    })
  } catch (error) {
    console.error('Check-out error:', error)

    return res.status(500).json({
      message: 'Server error during check-out.',
    })
  }
}

// -----------------------------
// PERSONAL ATTENDANCE HISTORY
// -----------------------------

export const getMyAttendance = async (req, res) => {
  try {
    const employee = await getEmployeeProfile(req.user.id)

    if (!employee) {
      return res.status(404).json({
        message: 'Employee profile not found.',
      })
    }

    const attendance = await Attendance.find({
      employeeId: employee._id,
    }).sort({ date: -1 })

    return res.status(200).json({
      count: attendance.length,
      attendance,
    })
  } catch (error) {
    console.error('Personal attendance error:', error)

    return res.status(500).json({
      message: 'Server error while retrieving attendance.',
    })
  }
}

// -----------------------------
// HR / MANAGER ATTENDANCE VIEW
// -----------------------------

const attendanceFilterSchema = z.object({
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
}).refine(
  data => !data.startDate || !data.endDate || data.startDate <= data.endDate,
  { message: 'Start date must not be after end date.' }
)

export const getAttendance = async (req, res) => {
  try {
    if (!['HR', 'MANAGER'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to view organization attendance.',
      })
    }

    const validation = attendanceFilterSchema.safeParse(req.query)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid date filters.',
        errors: validation.error.issues,
      })
    }

    const filter = {}
    const { startDate, endDate } = validation.data

    if (startDate || endDate) {
      filter.date = {}

      if (startDate) {
        filter.date.$gte = new Date(`${startDate}T00:00:00.000Z`)
      }

      if (endDate) {
        const exclusiveEnd = new Date(`${endDate}T00:00:00.000Z`)
        exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1)
        filter.date.$lt = exclusiveEnd
      }
    }

    if (req.user.role === 'MANAGER') {
      const manager = await getEmployeeProfile(req.user.id)

      if (!manager) {
        return res.status(404).json({
          message: 'Manager profile not found.',
        })
      }

      const teamMembers = await Employee.find({
        managerId: manager._id,
      }).select('_id')

      filter.employeeId = {
        $in: teamMembers.map(employee => employee._id),
      }
    }

    const attendance = await Attendance.find(filter)
      .populate({
        path: 'employeeId',
        populate: {
          path: 'userId',
          select: 'name email role',
        },
      })
      .sort({ date: -1, checkIn: -1 })

    return res.status(200).json({
      count: attendance.length,
      attendance,
    })
  } catch (error) {
    console.error('Get attendance error:', error)

    return res.status(500).json({
      message: 'Server error while retrieving attendance.',
    })
  }
}
