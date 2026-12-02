
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import leaveRoutes from './routes/leaveRoutes.js'
import announcementRoutes from './routes/announcementRoutes.js'
import trainingRoutes from './routes/trainingRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/leaves', leaveRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/training', trainingRoutes)
app.use('/api/dashboard', dashboardRoutes)

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to StaffSync API!',
    status: 'Server is running',
  })
})

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err)

  res.status(500).json({
    message: 'An unexpected server error occurred.',
  })
})

// Start server after database connection
const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`StaffSync server running on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.message)
  process.exit(1)
})