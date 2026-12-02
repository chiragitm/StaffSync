
import mongoose from 'mongoose'
import { z } from 'zod'
import Announcement from '../models/Announcement.js'

const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3).max(150),
  content: z.string().trim().min(5).max(3000),
}).strict()

// HR creates an announcement
export const createAnnouncement = async (req, res) => {
  try {
    if (req.user.role !== 'HR') {
      return res.status(403).json({
        message: 'Only HR can create announcements.',
      })
    }

    const validation = createAnnouncementSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid announcement details.',
        errors: validation.error.issues,
      })
    }

    const announcement = await Announcement.create({
      ...validation.data,
      createdBy: req.user.id,
      publishedAt: new Date(),
    })

    return res.status(201).json({
      message: 'Announcement created successfully.',
      announcement,
    })
  } catch (error) {
    console.error('Create announcement error:', error)
    return res.status(500).json({
      message: 'Server error while creating announcement.',
    })
  }
}

// All authenticated roles can view announcements
export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'name email role')
      .sort({ publishedAt: -1 })

    return res.status(200).json({
      count: announcements.length,
      announcements,
    })
  } catch (error) {
    console.error('Get announcements error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving announcements.',
    })
  }
}

// Retrieve one announcement
export const getAnnouncementById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid announcement ID.',
      })
    }

    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'name email role')

    if (!announcement) {
      return res.status(404).json({
        message: 'Announcement not found.',
      })
    }

    return res.status(200).json({ announcement })
  } catch (error) {
    console.error('Get announcement error:', error)
    return res.status(500).json({
      message: 'Server error while retrieving announcement.',
    })
  }
}
