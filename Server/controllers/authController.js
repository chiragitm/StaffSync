
import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
})

export const login = async (req, res) => {
  try {
    const validation = loginSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        message: 'Please provide a valid email and password.',
      })
    }

    const { email, password } = validation.data

    const user = await User.findOne({
      email: email.toLowerCase(),
    })

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.passwordHash
    )

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d',
      }
    )

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    res.status(500).json({
      message: 'Server error during login.',
    })
  }
}

export const getMe = async (req, res) => {
  res.status(200).json({
    user: req.user,
  })
}
