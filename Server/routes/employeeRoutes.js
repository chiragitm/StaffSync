import express from 'express'

import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
} from '../controllers/employeeController.js'

import {
  authenticate,
  authorizeRoles,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All routes require authentication
router.use(authenticate)

// Create accounts: HR only
router.post(
  '/',
  authorizeRoles('HR'),
  createEmployee
)

// List employees: access filtered by role
router.get('/', getEmployees)

// View one employee: access checked in controller
router.get('/:id', getEmployeeById)

// Update profile: HR or employee updating their own contact details
router.put('/:id', updateEmployee)

// Deactivate account: HR only
router.patch(
  '/:id/deactivate',
  authorizeRoles('HR'),
  deactivateEmployee
)

export default router