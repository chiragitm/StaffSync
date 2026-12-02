
import express from 'express'
import {
  createTrainingProgram,
  getTrainingPrograms,
  getTrainingProgramById,
  updateTrainingProgram,
  deleteTrainingProgram,
} from '../controllers/trainingController.js'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(authenticate)

router.post('/', authorizeRoles('HR'), createTrainingProgram)
router.get('/', getTrainingPrograms)
router.get('/:id', getTrainingProgramById)
router.put('/:id', authorizeRoles('HR'), updateTrainingProgram)
router.delete('/:id', authorizeRoles('HR'), deleteTrainingProgram)

export default router
