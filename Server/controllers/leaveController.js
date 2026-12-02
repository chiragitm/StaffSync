
import mongoose from 'mongoose'
import { z } from 'zod'
import LeaveRequest from '../models/LeaveRequest.js'
import Employee from '../models/Employee.js'

// Validation for submitting a leave request
const applyLeaveSchema = z.object({
  startDate: z.string().date(),
  endDate: z.string().date(),
  leaveType: z.enum(['CASUAL', 'SICK', 'EARNED', 'OTHER']),
  reason: z.string().trim().min(5).max(500),
}).strict().refine(
  data => data.endDate >= data.startDate,
  { message: 'End date must be on or after start date.', path: ['endDate'] }
)

// Validation for reviewing a request
const reviewLeaveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewComment: z.string().trim().max(500).optional().default(''),
}).strict()

// Submit a leave request (Employee only)
export const applyLeave = async (req, res) => {
  try {
    if (req.user.role !== 'EMPLOYEE') {
      return res.status(403).json({
        message: 'Only employees can submit leave requests.',
      })
    }

    const validation = applyLeaveSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid leave application.',
        errors: validation.error.issues,
      })
    }

    const employee = await Employee.findOne({ userId: req.user.id })

    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' })
    }

    const { startDate, endDate, leaveType, reason } = validation.data

    const leaveRequest = await LeaveRequest.create({
      employeeId: employee._id,
      startDate: new Date(`${startDate}T00:00:00.000Z`),
      endDate: new Date(`${endDate}T00:00:00.000Z`),
      leaveType,
      reason,
      status: 'PENDING',
    })

    return res.status(201).json({
      message: 'Leave request submitted successfully.',
      leaveRequest,
    })
  } catch (error) {
    console.error('Apply leave error:', error)
    return res.status(500).json({
      message: 'Server error while submitting leave request.',
    })
  }
}

// View leave requests according to role
export const getLeaveRequests = async (req, res) => {
  try {
    const filter = {}

    if (req.user.role === 'EMPLOYEE') {
      const employee = await Employee.findOne({ userId: req.user.id })

      if (!employee) {
        return res.status(404).json({ message: 'Employee profile not found.' })
      }

      filter.employeeId = employee._id
    } else if (req.user.role === 'MANAGER') {
      const manager = await Employee.findOne({ userId: req.user.id })

      if (!manager) {
        return res.status(404).json({ message: 'Manager profile not found.' })
      }

      const teamMembers = await Employee.find({
        managerId: manager._id,
      }).select('_id')

      filter.employeeId = {
        $in: teamMembers.map(employee => employee._id),
      }
    } else if (req.user.role !== 'HR') {
      return res.status(403).json({
        message: 'You do not have permission to view leave requests.',
      })
    }

    const leaveRequests = await LeaveRequest.find(filter)
      .populate({
        path: 'employeeId',
        populate: {
          path: 'userId',
          select: 'name email role',
        },
      })
      .populate('reviewedBy', 'name email role')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      count: leaveRequests.length,
      leaveRequests,
    })
  } catch (error) {
    console.error('Get leave requests error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving leave requests.',
    })
  }
}

// View one leave request, subject to role permissions
export const getLeaveRequestById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid leave request ID.' })
    }

    const leaveRequest = await LeaveRequest.findById(req.params.id)
      .populate({
        path: 'employeeId',
        populate: {
          path: 'userId',
          select: 'name email role',
        },
      })
      .populate('reviewedBy', 'name email role')

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found.' })
    }

    const employeeId = leaveRequest.employeeId?._id

    if (req.user.role === 'EMPLOYEE') {
      const employee = await Employee.findOne({ userId: req.user.id })

      if (!employee || employee._id.toString() !== employeeId.toString()) {
        return res.status(403).json({ message: 'You cannot access this leave request.' })
      }
    } else if (req.user.role === 'MANAGER') {
      const manager = await Employee.findOne({ userId: req.user.id })

      if (!manager || leaveRequest.employeeId.managerId?.toString() !== manager._id.toString()) {
        return res.status(403).json({ message: 'You cannot access this leave request.' })
      }
    } else if (req.user.role !== 'HR') {
      return res.status(403).json({ message: 'Access denied.' })
    }

    return res.status(200).json({ leaveRequest })
  } catch (error) {
    console.error('Get leave request error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving leave request.',
    })
  }
}

// Approve or reject a pending request
export const reviewLeaveRequest = async (req, res) => {
  try {
    if (!['HR', 'MANAGER'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'Only HR or Managers can review leave requests.',
      })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid leave request ID.' })
    }

    const validation = reviewLeaveSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid review details.',
        errors: validation.error.issues,
      })
    }

    const leaveRequest = await LeaveRequest.findById(req.params.id)

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found.' })
    }

    if (leaveRequest.status !== 'PENDING') {
      return res.status(409).json({
        message: 'This leave request has already been reviewed.',
      })
    }

    if (req.user.role === 'MANAGER') {
      const manager = await Employee.findOne({ userId: req.user.id })

      if (!manager) {
        return res.status(404).json({ message: 'Manager profile not found.' })
      }

      const employee = await Employee.findById(leaveRequest.employeeId)

      if (!employee || employee.managerId?.toString() !== manager._id.toString()) {
        return res.status(403).json({
          message: 'You can only review leave requests from your assigned team.',
        })
      }
    }

    leaveRequest.status = validation.data.status
    leaveRequest.reviewComment = validation.data.reviewComment
    leaveRequest.reviewedBy = req.user.id
    leaveRequest.reviewedAt = new Date()

    await leaveRequest.save()

    return res.status(200).json({
      message: `Leave request ${validation.data.status.toLowerCase()} successfully.`,
      leaveRequest,
    })
  } catch (error) {
    console.error('Review leave request error:', error)
    return res.status(500).json({
      message: 'Server error while reviewing leave request.',
    })
  }
}
