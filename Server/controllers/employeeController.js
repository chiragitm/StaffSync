import mongoose from 'mongoose'
import User from '../models/User.js'
import Employee from '../models/Employee.js'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

// -----------------------------
// VALIDATION SCHEMAS
// -----------------------------

const createEmployeeSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(['MANAGER', 'EMPLOYEE']),
  employeeId: z.string().trim().min(1),
  department: z.string().trim().min(1),
  designation: z.string().trim().min(1),
  joiningDate: z.coerce.date(),
  phone: z.string().trim().optional().default(''),
  address: z.string().trim().optional().default(''),
  managerId: z.string().optional(),
})

const updateEmployeeSchema = z.object({
  name: z.string().trim().min(2).optional(),
  employeeId: z.string().trim().min(1).optional(),
  department: z.string().trim().min(1).optional(),
  designation: z.string().trim().min(1).optional(),
  joiningDate: z.coerce.date().optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  managerId: z.string().nullable().optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'Provide at least one field to update.' }
)

const updateContactSchema = z.object({
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: 'Provide at least one contact field to update.' }
)

// -----------------------------
// HELPER: CHECK RECORD ACCESS
// -----------------------------

const canAccessEmployee = async (user, employee) => {
  const employeeUserId = employee.userId?._id || employee.userId

  if (user.role === 'HR') return true

  if (user.role === 'EMPLOYEE') {
    return employeeUserId.toString() === user.id.toString()
  }

  if (user.role === 'MANAGER') {
    const manager = await Employee.findOne({ userId: user.id })

    const assignedManagerId =
      employee.managerId?._id || employee.managerId

    return manager &&
      assignedManagerId?.toString() === manager._id.toString()
  }

  return false
}

// -----------------------------
// CREATE MANAGER / EMPLOYEE
// -----------------------------

export const createEmployee = async (req, res) => {
  let session

  try {
    const validation = createEmployeeSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid account details.',
        errors: validation.error.issues,
      })
    }

    const data = validation.data
    const email = data.email.toLowerCase()
    const employeeId = data.employeeId.toUpperCase()

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      })
    }

    const existingEmployee = await Employee.findOne({ employeeId })
    if (existingEmployee) {
      return res.status(409).json({
        message: 'This employee ID is already in use.',
      })
    }

    let manager = null

    if (data.managerId) {
      if (!mongoose.isValidObjectId(data.managerId)) {
        return res.status(400).json({
          message: 'Invalid manager ID.',
        })
      }

      manager = await Employee.findById(data.managerId)

      if (!manager) {
        return res.status(400).json({
          message: 'Assigned manager was not found.',
        })
      }

      const managerUser = await User.findById(manager.userId)

      if (!managerUser || managerUser.role !== 'MANAGER' || !managerUser.isActive) {
        return res.status(400).json({
          message: 'Selected account is not an active manager.',
        })
      }
    }

    if (data.role === 'MANAGER' && data.managerId) {
      return res.status(400).json({
        message: 'Managers cannot be assigned another manager.',
      })
    }

    const passwordHash = await bcrypt.hash(data.password, 12)

    // Save both related records in one transaction
    session = await mongoose.startSession()

    let createdUser
    let createdEmployee

    await session.withTransaction(async () => {
      const users = await User.create([{
        name: data.name,
        email,
        passwordHash,
        role: data.role,
        isActive: true,
      }], { session })

      createdUser = users[0]

      const employees = await Employee.create([{
        userId: createdUser._id,
        employeeId,
        department: data.department,
        designation: data.designation,
        joiningDate: data.joiningDate,
        phone: data.phone,
        address: data.address,
        managerId: data.role === 'EMPLOYEE' ? manager?._id || null : null,
      }], { session })

      createdEmployee = employees[0]
    })

    return res.status(201).json({
      message: `${data.role} account created successfully.`,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
      },
      employee: {
        id: createdEmployee._id,
        employeeId: createdEmployee.employeeId,
        department: createdEmployee.department,
        designation: createdEmployee.designation,
        managerId: createdEmployee.managerId,
      },
    })
  } catch (error) {
    console.error('Create employee error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email or employee ID already exists.',
      })
    }

    return res.status(500).json({
      message: 'Server error while creating account.',
    })
  } finally {
    if (session) await session.endSession()
  }
}

// -----------------------------
// GET EMPLOYEE LIST
// -----------------------------

export const getEmployees = async (req, res) => {
  try {
    let filter = {}

    if (req.user.role === 'MANAGER') {
      const manager = await Employee.findOne({ userId: req.user.id })

      if (!manager) {
        return res.status(404).json({
          message: 'Manager profile not found.',
        })
      }

      filter.managerId = manager._id
    } else if (req.user.role === 'EMPLOYEE') {
      filter.userId = req.user.id
    }

    const employees = await Employee.find(filter)
      .populate('userId', 'name email role isActive')
      .populate({
        path: 'managerId',
        populate: {
          path: 'userId',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 })

    return res.status(200).json({
      count: employees.length,
      employees,
    })
  } catch (error) {
    console.error('Get employees error:', error)

    return res.status(500).json({
      message: 'Server error while retrieving employees.',
    })
  }
}

// -----------------------------
// GET SINGLE EMPLOYEE
// -----------------------------

export const getEmployeeById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid employee ID.',
      })
    }

    const employee = await Employee.findById(req.params.id)
      .populate('userId', 'name email role isActive')
      .populate({
        path: 'managerId',
        populate: {
          path: 'userId',
          select: 'name email',
        },
      })

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found.',
      })
    }

    if (!await canAccessEmployee(req.user, employee)) {
      return res.status(403).json({
        message: 'You cannot access this employee profile.',
      })
    }

    return res.status(200).json({ employee })
  } catch (error) {
    console.error('Get employee error:', error)

    return res.status(500).json({
      message: 'Server error while retrieving employee.',
    })
  }
}

// -----------------------------
// UPDATE EMPLOYEE
// -----------------------------

export const updateEmployee = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid employee ID.',
      })
    }

    const employee = await Employee.findById(req.params.id)

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found.',
      })
    }

    const isHR = req.user.role === 'HR'
    const isOwner =
      employee.userId.toString() === req.user.id.toString()

    if (!isHR && !(req.user.role === 'EMPLOYEE' && isOwner)) {
      return res.status(403).json({
        message: 'You cannot update this employee profile.',
      })
    }

    if (isHR) {
      const validation = updateEmployeeSchema.safeParse(req.body)

      if (!validation.success) {
        return res.status(400).json({
          message: 'Invalid update details.',
          errors: validation.error.issues,
        })
      }

      const data = validation.data

      if (data.employeeId) {
        const duplicate = await Employee.findOne({
          employeeId: data.employeeId.toUpperCase(),
          _id: { $ne: employee._id },
        })

        if (duplicate) {
          return res.status(409).json({
            message: 'This employee ID is already in use.',
          })
        }

        employee.employeeId = data.employeeId.toUpperCase()
      }

      if (data.name) {
        await User.findByIdAndUpdate(employee.userId, {
          name: data.name,
        })
      }

      if (data.department !== undefined) employee.department = data.department
      if (data.designation !== undefined) employee.designation = data.designation
      if (data.joiningDate !== undefined) employee.joiningDate = data.joiningDate

      if (data.phone !== undefined) employee.phone = data.phone
      if (data.address !== undefined) employee.address = data.address

      if (data.managerId !== undefined) {
        const employeeUser = await User.findById(employee.userId)

        if (employeeUser?.role === 'MANAGER') {
          return res.status(400).json({
            message: 'Managers cannot be assigned another manager.',
          })
        }
        if (data.managerId === null || data.managerId === '') {
          employee.managerId = null
        } else {
          if (!mongoose.isValidObjectId(data.managerId)) {
            return res.status(400).json({
              message: 'Invalid manager ID.',
            })
          }

          const manager = await Employee.findById(data.managerId)

          if (!manager) {
            return res.status(400).json({
              message: 'Manager profile not found.',
            })
          }

          const managerUser = await User.findById(manager.userId)

          if (!managerUser || managerUser.role !== 'MANAGER' || !managerUser.isActive) {
            return res.status(400).json({
              message: 'Selected account is not an active manager.',
            })
          }

          if (manager._id.toString() === employee._id.toString()) {
            return res.status(400).json({
              message: 'An employee cannot be their own manager.',
            })
          }

          employee.managerId = manager._id
        }
      }
    } else {
      const validation = updateContactSchema.safeParse(req.body)

      if (!validation.success) {
        return res.status(400).json({
          message: 'Only contact details can be updated.',
          errors: validation.error.issues,
        })
      }

      const data = validation.data

      if (data.phone !== undefined) employee.phone = data.phone
      if (data.address !== undefined) employee.address = data.address
    }

    await employee.save()

    const updatedEmployee = await Employee.findById(employee._id)
      .populate('userId', 'name email role isActive')
      .populate('managerId')

    return res.status(200).json({
      message: 'Employee profile updated successfully.',
      employee: updatedEmployee,
    })
  } catch (error) {
    console.error('Update employee error:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Employee ID already exists.',
      })
    }

    return res.status(500).json({
      message: 'Server error while updating employee.',
    })
  }
}

// -----------------------------
// DEACTIVATE EMPLOYEE ACCOUNT
// -----------------------------

export const deactivateEmployee = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid employee ID.',
      })
    }

    const employee = await Employee.findById(req.params.id)

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found.',
      })
    }

    if (employee.userId.toString() === req.user.id.toString()) {
      return res.status(400).json({
        message: 'You cannot deactivate your own account.',
      })
    }

    // Prevent deactivating managers who still have assigned employees
    const assignedEmployees = await Employee.countDocuments({
      managerId: employee._id,
    })

    if (assignedEmployees > 0) {
      return res.status(409).json({
        message: 'Reassign this manager’s employees before deactivating the account.',
      })
    }

    const user = await User.findById(employee.userId)

    if (!user) {
      return res.status(404).json({
        message: 'Associated user account not found.',
      })
    }

    if (!user.isActive) {
      return res.status(400).json({
        message: 'This account is already deactivated.',
      })
    }

    user.isActive = false
    await user.save()

    return res.status(200).json({
      message: 'Employee account deactivated successfully.',
    })
  } catch (error) {
    console.error('Deactivate employee error:', error)

    return res.status(500).json({
      message: 'Server error while deactivating account.',
    })
  }
}