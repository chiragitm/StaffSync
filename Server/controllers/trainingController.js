
import mongoose from 'mongoose'
import { z } from 'zod'
import TrainingProgram from '../models/TrainingProgram.js'

const trainingSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(5).max(3000),
  startDate: z.string().date(),
  endDate: z.string().date(),
}).strict().refine(
  data => data.endDate >= data.startDate,
  {
    message: 'End date must be on or after start date.',
    path: ['endDate'],
  }
)

const updateTrainingSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().min(5).max(3000).optional(),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
}).strict().refine(
  data =>
    !data.startDate ||
    !data.endDate ||
    data.endDate >= data.startDate,
  {
    message: 'End date must be on or after start date.',
    path: ['endDate'],
  }
)

// HR creates a training program
export const createTrainingProgram = async (req, res) => {
  try {
    if (req.user.role !== 'HR') {
      return res.status(403).json({
        message: 'Only HR can create training programs.',
      })
    }

    const validation = trainingSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid training program details.',
        errors: validation.error.issues,
      })
    }

    const { title, description, startDate, endDate } = validation.data

    const program = await TrainingProgram.create({
      title,
      description,
      startDate: new Date(`${startDate}T00:00:00.000Z`),
      endDate: new Date(`${endDate}T00:00:00.000Z`),
      createdBy: req.user.id,
    })

    return res.status(201).json({
      message: 'Training program created successfully.',
      program,
    })
  } catch (error) {
    console.error('Create training program error:', error)
    return res.status(500).json({
      message: 'Server error while creating training program.',
    })
  }
}

// All authenticated roles can view training programs
export const getTrainingPrograms = async (req, res) => {
  try {
    const programs = await TrainingProgram.find()
      .populate('createdBy', 'name email role')
      .sort({ startDate: 1 })

    return res.status(200).json({
      count: programs.length,
      programs,
    })
  } catch (error) {
    console.error('Get training programs error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving training programs.',
    })
  }
}

// Retrieve one training program
export const getTrainingProgramById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid training program ID.',
      })
    }

    const program = await TrainingProgram.findById(req.params.id)
      .populate('createdBy', 'name email role')

    if (!program) {
      return res.status(404).json({
        message: 'Training program not found.',
      })
    }

    return res.status(200).json({ program })
  } catch (error) {
    console.error('Get training program error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving training program.',
    })
  }
}

// HR updates a training program
export const updateTrainingProgram = async (req, res) => {
  try {
    if (req.user.role !== 'HR') {
      return res.status(403).json({
        message: 'Only HR can update training programs.',
      })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid training program ID.',
      })
    }

    const validation = updateTrainingSchema.safeParse(req.body)

    if (!validation.success || Object.keys(validation.data || {}).length === 0) {
      return res.status(400).json({
        message: 'Provide valid training program details to update.',
        errors: validation.success ? [] : validation.error.issues,
      })
    }

    const program = await TrainingProgram.findById(req.params.id)

    if (!program) {
      return res.status(404).json({
        message: 'Training program not found.',
      })
    }

    Object.assign(program, validation.data)

    if (validation.data.startDate) {
      program.startDate = new Date(`${validation.data.startDate}T00:00:00.000Z`)
    }

    if (validation.data.endDate) {
      program.endDate = new Date(`${validation.data.endDate}T00:00:00.000Z`)
    }

    if (program.endDate < program.startDate) {
      return res.status(400).json({
        message: 'End date must be on or after start date.',
      })
    }

    await program.save()

    return res.status(200).json({
      message: 'Training program updated successfully.',
      program,
    })
  } catch (error) {
    console.error('Update training program error:', error)
    return res.status(500).json({
      message: 'Server error while updating training program.',
    })
  }
}

// HR deletes a training program
export const deleteTrainingProgram = async (req, res) => {
  try {
    if (req.user.role !== 'HR') {
      return res.status(403).json({
        message: 'Only HR can delete training programs.',
      })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid training program ID.',
      })
    }

    const program = await TrainingProgram.findByIdAndDelete(req.params.id)

    if (!program) {
      return res.status(404).json({
        message: 'Training program not found.',
      })
    }

    return res.status(200).json({
      message: 'Training program deleted successfully.',
    })
  } catch (error) {
    console.error('Delete training program error:', error)
    return res.status(500).json({
      message: 'Server error while deleting training program.',
    })
  }
}
