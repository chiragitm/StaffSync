
import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

import connectDB from '../config/db.js'
import User from '../models/User.js'
import Employee from '../models/Employee.js'
import Attendance from '../models/Attendance.js'
import LeaveRequest from '../models/LeaveRequest.js'
import Announcement from '../models/Announcement.js'
import TrainingProgram from '../models/TrainingProgram.js'

// Demo-only password for all Northstar sample accounts.
// Override it by setting DEMO_PASSWORD in your local .env file.
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Northstar@2026'

const getIndiaDateParts = (daysAgo = 0) => {
  const now = new Date()
  const indiaNow = new Date(
    now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  )

  indiaNow.setDate(indiaNow.getDate() - daysAgo)

  return {
    year: indiaNow.getFullYear(),
    month: indiaNow.getMonth(),
    day: indiaNow.getDate(),
  }
}

// Store date-only values at UTC midnight, matching the app's date convention.
const indiaDate = (daysAgo = 0) => {
  const { year, month, day } = getIndiaDateParts(daysAgo)
  return new Date(Date.UTC(year, month, day))
}

// Create a real timestamp corresponding to an Indian local time.
const indiaTime = (daysAgo, hour, minute) => {
  const { year, month, day } = getIndiaDateParts(daysAgo)
  const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  return new Date(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`)
}

const managers = [
  { code: 'M001', name: 'Aarav Mehta', email: 'aarav@northstar.demo', department: 'Engineering', designation: 'Engineering Manager' },
  { code: 'M002', name: 'Priya Sharma', email: 'priya@northstar.demo', department: 'Human Resources', designation: 'HR Operations Manager' },
  { code: 'M003', name: 'Kabir Singh', email: 'kabir@northstar.demo', department: 'Marketing', designation: 'Marketing Manager' },
]

const employees = [
  { code: 'E001', name: 'Riya Kapoor', email: 'riya@northstar.demo', department: 'Engineering', designation: 'Frontend Developer', manager: 'M001' },
  { code: 'E002', name: 'Arjun Verma', email: 'arjun@northstar.demo', department: 'Engineering', designation: 'Backend Developer', manager: 'M001' },
  { code: 'E003', name: 'Ananya Joshi', email: 'ananya@northstar.demo', department: 'Engineering', designation: 'UI/UX Designer', manager: 'M001' },
  { code: 'E004', name: 'Dev Malhotra', email: 'dev@northstar.demo', department: 'Engineering', designation: 'QA Engineer', manager: 'M001' },

  { code: 'E005', name: 'Meera Nair', email: 'meera@northstar.demo', department: 'Human Resources', designation: 'HR Executive', manager: 'M002' },
  { code: 'E006', name: 'Ishaan Gupta', email: 'ishaan@northstar.demo', department: 'Human Resources', designation: 'Recruitment Associate', manager: 'M002' },
  { code: 'E007', name: 'Sana Khan', email: 'sana@northstar.demo', department: 'Human Resources', designation: 'Training Coordinator', manager: 'M002' },
  { code: 'E008', name: 'Aditya Rao', email: 'aditya@northstar.demo', department: 'Human Resources', designation: 'HR Analyst', manager: 'M002' },

  { code: 'E009', name: 'Tara Shah', email: 'tara@northstar.demo', department: 'Marketing', designation: 'Marketing Executive', manager: 'M003' },
  { code: 'E010', name: 'Vivaan Das', email: 'vivaan@northstar.demo', department: 'Marketing', designation: 'Content Writer', manager: 'M003' },
  { code: 'E011', name: 'Ira Bose', email: 'ira@northstar.demo', department: 'Marketing', designation: 'Social Media Associate', manager: 'M003' },
  { code: 'E012', name: 'Reyansh Jain', email: 'reyansh@northstar.demo', department: 'Marketing', designation: 'SEO Analyst', manager: 'M003' },
]

const announcementData = [
  ['December Town Hall', 'Our monthly town hall will take place this Friday. Team updates and upcoming goals will be discussed.'],
  ['Updated Attendance Guidelines', 'Please remember to check in when starting your workday and check out before leaving.'],
  ['Holiday Schedule', 'The updated holiday schedule for the coming months is now available.'],
  ['Employee Learning Week', 'This month, employees are encouraged to participate in available learning programmes.'],
  ['Office Maintenance Notice', 'Scheduled office maintenance will take place this weekend.'],
  ['Performance Review Cycle', 'The next performance review cycle will begin soon. Managers will share further details.'],
  ['Cybersecurity Awareness', 'Please follow company security guidelines and complete the assigned awareness training.'],
  ['Team Collaboration Day', 'Departments are encouraged to plan a collaborative activity this month.'],
  ['New Joiner Welcome', 'Please welcome our newest team members and help them settle into their roles.'],
  ['Monthly Newsletter', 'The latest company newsletter is available. Please check the shared company updates.'],
]

const trainingData = [
  ['Workplace Communication', 'Improve professional communication and collaboration skills.', 3, 5],
  ['Introduction to Cybersecurity', 'Learn essential practices for protecting company information.', 1, 4],
  ['Advanced Excel Skills', 'Explore spreadsheet functions and practical data analysis.', -2, 2],
  ['Leadership Essentials', 'Build foundational leadership and team management skills.', 7, 10],
  ['Project Management Basics', 'Understand project planning, execution and monitoring.', 12, 15],
  ['JavaScript Fundamentals', 'Strengthen core JavaScript programming concepts.', 5, 8],
  ['Effective Time Management', 'Learn practical methods for organizing daily work.', -5, -2],
  ['Customer Communication', 'Develop effective customer interaction and support skills.', 15, 18],
  ['Data Privacy Awareness', 'Understand responsible handling of personal and company data.', 20, 22],
  ['Team Collaboration Workshop', 'Explore methods for productive teamwork across departments.', 25, 27],
]

const runSeed = async () => {
  try {
    if (DEMO_PASSWORD.length < 8) {
      throw new Error('DEMO_PASSWORD must contain at least 8 characters.')
    }

    await connectDB()

    console.log('\n--- StaffSync Demo Data Setup ---\n')

    // Reuse the existing HR account. Never create or modify it here.
    const hr = await User.findOne({ role: 'HR', isActive: true })

    if (!hr) {
      throw new Error('No active HR account found. Run seedHR.js first.')
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12)

    // Create or update only the Northstar demo manager accounts.
    const managerProfiles = {}

    for (const manager of managers) {
      const user = await User.findOneAndUpdate(
        { email: manager.email },
        {
          $set: {
            name: manager.name,
            email: manager.email,
            passwordHash,
            role: 'MANAGER',
            isActive: true,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )

      const profile = await Employee.findOneAndUpdate(
        { employeeId: `NST-${manager.code}` },
        {
          $set: {
            userId: user._id,
            employeeId: `NST-${manager.code}`,
            department: manager.department,
            designation: manager.designation,
            managerId: null,
            joiningDate: indiaDate(400),
            phone: '9876500001',
            address: 'Northstar Technologies, Jaipur',
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )

      managerProfiles[manager.code] = { user, profile }
    }

    // Create or update the employee accounts and their profiles.
    const employeeProfiles = []

    for (const employee of employees) {
      const user = await User.findOneAndUpdate(
        { email: employee.email },
        {
          $set: {
            name: employee.name,
            email: employee.email,
            passwordHash,
            role: 'EMPLOYEE',
            isActive: true,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )

      const managerProfile = managerProfiles[employee.manager].profile

      const profile = await Employee.findOneAndUpdate(
        { employeeId: `NST-${employee.code}` },
        {
          $set: {
            userId: user._id,
            employeeId: `NST-${employee.code}`,
            department: employee.department,
            designation: employee.designation,
            managerId: managerProfile._id,
            joiningDate: indiaDate(180),
            phone: '9876500002',
            address: 'Jaipur, Rajasthan',
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )

      employeeProfiles.push({ user, profile })
    }

    // Add today's attendance for all 15 Northstar employee profiles.
    // A few records have different statuses to make dashboards realistic.
    const todayStatuses = [
      'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT',
      'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT',
      'PRESENT', 'PRESENT', 'ABSENT', 'ABSENT', 'HALF_DAY',
    ]

    const allProfiles = [
      ...Object.values(managerProfiles).map((item) => item.profile),
      ...employeeProfiles.map((item) => item.profile),
    ]

    for (let i = 0; i < allProfiles.length; i++) {
      const status = todayStatuses[i]
      const attendance = {
        employeeId: allProfiles[i]._id,
        date: indiaDate(0),
        status,
        checkIn: status === 'ABSENT' ? null : indiaTime(0, 9, 0 + (i % 20)),
        checkOut: status === 'PRESENT' ? indiaTime(0, 17, 30) : null,
      }

      await Attendance.findOneAndUpdate(
        { employeeId: allProfiles[i]._id, date: indiaDate(0) },
        { $set: attendance },
        { upsert: true, setDefaultsOnInsert: true }
      )
    }

    // Add two previous days of attendance for a little history.
    for (let daysAgo = 1; daysAgo <= 2; daysAgo++) {
      for (let i = 0; i < allProfiles.length; i++) {
        const attendance = {
          employeeId: allProfiles[i]._id,
          date: indiaDate(daysAgo),
          status: i === 14 && daysAgo === 1 ? 'HALF_DAY' : 'PRESENT',
          checkIn: indiaTime(daysAgo, 9, 5 + (i % 15)),
          checkOut: indiaTime(daysAgo, 17, 30),
        }

        await Attendance.findOneAndUpdate(
          { employeeId: allProfiles[i]._id, date: indiaDate(daysAgo) },
          { $set: attendance },
          { upsert: true, setDefaultsOnInsert: true }
        )
      }
    }

    // Leave requests: mix pending, approved and rejected examples.
    const leaveData = [
      [0, 2, 'CASUAL', 'Family commitment', 'PENDING'],
      [1, 5, 'SICK', 'Not feeling well', 'APPROVED'],
      [2, 8, 'EARNED', 'Personal work', 'PENDING'],
      [3, 12, 'CASUAL', 'Family function', 'REJECTED'],
      [4, 15, 'SICK', 'Medical appointment', 'APPROVED'],
      [5, 20, 'OTHER', 'Personal reasons', 'PENDING'],
      [6, 25, 'CASUAL', 'Travel plans', 'APPROVED'],
      [7, 30, 'EARNED', 'Planned break', 'PENDING'],
      [8, 35, 'SICK', 'Health reasons', 'REJECTED'],
      [9, 40, 'CASUAL', 'Family event', 'APPROVED'],
      [10, 45, 'EARNED', 'Personal work', 'PENDING'],
      [11, 50, 'OTHER', 'Important personal work', 'APPROVED'],
      [0, 60, 'CASUAL', 'Personal commitment', 'REJECTED'],
      [4, 65, 'EARNED', 'Short vacation', 'PENDING'],
      [8, 70, 'CASUAL', 'Family commitment', 'APPROVED'],
    ]

    for (let i = 0; i < leaveData.length; i++) {
      const [employeeIndex, daysAgo, leaveType, reason, status] = leaveData[i]
      const employeeProfile = employeeProfiles[employeeIndex].profile
      const reviewer = status === 'PENDING'
        ? null
        : status === 'APPROVED'
          ? hr._id
          : managerProfiles[employees[employeeIndex].manager].user._id

      const startDate = indiaDate(-daysAgo)
      const endDate = indiaDate(-(daysAgo - 1))

      await LeaveRequest.findOneAndUpdate(
        {
          employeeId: employeeProfile._id,
          startDate,
          reason,
        },
        {
          $set: {
            employeeId: employeeProfile._id,
            reviewedBy: reviewer,
            startDate,
            endDate,
            leaveType,
            reason,
            status,
            reviewedAt: status === 'PENDING' ? null : new Date(),
            reviewComment: status === 'PENDING'
              ? ''
              : status === 'APPROVED'
                ? 'Approved by HR.'
                : 'Please discuss alternative dates with your manager.',
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      )
    }

    // Announcements created by the existing HR account.
    for (let i = 0; i < announcementData.length; i++) {
      const [title, content] = announcementData[i]

      await Announcement.findOneAndUpdate(
        { createdBy: hr._id, title },
        {
          $set: {
            createdBy: hr._id,
            title,
            content,
            publishedAt: indiaTime(i, 10, 0),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      )
    }

    // Training programmes created by HR.
    for (const [title, description, startAgo, endAgo] of trainingData) {
      await TrainingProgram.findOneAndUpdate(
        { createdBy: hr._id, title },
        {
          $set: {
            createdBy: hr._id,
            title,
            description,
            startDate: indiaDate(-startAgo),
            endDate: indiaDate(-endAgo),
          },
        },
        { upsert: true, setDefaultsOnInsert: true }
      )
    }

    console.log('Northstar demo data created/updated successfully!\n')
    console.log('Existing HR account: preserved')
    console.log('Managers: 3')
    console.log('Employees: 12')
    console.log('Employee profiles: 15 (including managers)')
    console.log('Attendance: 45 records')
    console.log('Leave requests: 15')
    console.log('Announcements: 10')
    console.log('Training programmes: 10')
    console.log('\nDemo login password:', DEMO_PASSWORD)
    console.log('Demo account emails use the @northstar.demo domain.\n')
  } catch (error) {
    console.error('\nDemo data setup failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

runSeed()
