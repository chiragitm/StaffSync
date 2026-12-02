
import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import readline from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

import connectDB from '../config/db.js'
import User from '../models/User.js'

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
})

const createHR = async () => {
  try {
    console.log('\n--- StaffSync Initial HR Setup ---\n')

    const name = (await rl.question('HR Name: ')).trim()
    const email = (await rl.question('HR Email: ')).trim().toLowerCase()
    const password = await rl.question('Initial Password: ')

    if (!name || !email || !email.includes('@') || password.length < 8) {
      console.log('\nInvalid details. Password must be at least 8 characters.')
      return
    }

    await connectDB()

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      console.log('\nAn account with this email already exists.')
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const hr = await User.create({
      name,
      email,
      passwordHash,
      role: 'HR',
      isActive: true,
    })

    console.log('\nInitial HR account created successfully!')
    console.log(`Name: ${hr.name}`)
    console.log(`Email: ${hr.email}`)
    console.log(`Role: ${hr.role}`)
  } catch (error) {
    console.error('\nHR setup failed:', error.message)
  } finally {
    rl.close()
    await mongoose.disconnect()
  }
}

createHR()
