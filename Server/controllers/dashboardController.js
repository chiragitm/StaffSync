
import Employee from '../models/Employee.js'
import Attendance from '../models/Attendance.js'
import LeaveRequest from '../models/LeaveRequest.js'
import User from '../models/User.js'

const getToday = () => {
  const now = new Date()

  const indiaDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

  return new Date(`${indiaDate}T00:00:00.000Z`)
}

export const getDashboard = async (req, res) => {
  try {
    const today = getToday()
    const tomorrow = new Date(today)
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)

    // HR DASHBOARD
    
    // HR DASHBOARD
    if (req.user.role === 'HR') {
      const [managerUserIds, activeUserIds] = await Promise.all([
        User.distinct('_id', { role: 'MANAGER' }),
        User.distinct('_id', { isActive: true }),
      ])

      const [
        totalEmployees,
        totalManagers,
        activeEmployees,
        presentToday,
        pendingLeaves,
      ] = await Promise.all([
        Employee.countDocuments(),
        Employee.countDocuments({
          userId: { $in: managerUserIds },
        }),
        Employee.countDocuments({
          userId: { $in: activeUserIds },
        }),
        Attendance.countDocuments({
          date: today,
          status: 'PRESENT',
        }),
        LeaveRequest.countDocuments({
          status: 'PENDING',
        }),
      ])

      return res.status(200).json({
        role: 'HR',
        dashboard: {
          totalEmployees,
          totalManagers,
          activeEmployees,
          presentToday,
          pendingLeaves,
        },
      })
    }

    // FIND THE LOGGED-IN USER'S EMPLOYEE PROFILE
    const employee = await Employee.findOne({
      userId: req.user.id,
    })

    if (!employee) {
      return res.status(404).json({
        message: 'Employee profile not found.',
      })
    }

    // MANAGER DASHBOARD
    if (req.user.role === 'MANAGER') {
      const team = await Employee.find({
        managerId: employee._id,
      }).select('_id')

      const teamIds = team.map(member => member._id)

      const [
        teamSize,
        presentToday,
        pendingLeaves,
      ] = await Promise.all([
        Employee.countDocuments({
          managerId: employee._id,
        }),
        Attendance.countDocuments({
          employeeId: { $in: teamIds },
          date: today,
          status: 'PRESENT',
        }),
        LeaveRequest.countDocuments({
          employeeId: { $in: teamIds },
          status: 'PENDING',
        }),
      ])

      return res.status(200).json({
        role: 'MANAGER',
        dashboard: {
          teamSize,
          presentToday,
          pendingLeaves,
        },
      })
    }

    // EMPLOYEE DASHBOARD
    const [
      todayAttendance,
      pendingLeaves,
      approvedLeaves,
    ] = await Promise.all([
      Attendance.findOne({
        employeeId: employee._id,
        date: today,
      }),
      LeaveRequest.countDocuments({
        employeeId: employee._id,
        status: 'PENDING',
      }),
      LeaveRequest.countDocuments({
        employeeId: employee._id,
        status: 'APPROVED',
      }),
    ])

    return res.status(200).json({
      role: 'EMPLOYEE',
      dashboard: {
        name: req.user.name,
        employeeId: employee.employeeId,
        department: employee.department,
        designation: employee.designation,
        todayAttendance: todayAttendance
          ? todayAttendance.status
          : 'NOT_MARKED',
        checkIn: todayAttendance?.checkIn || null,
        checkOut: todayAttendance?.checkOut || null,
        pendingLeaves,
        approvedLeaves,
      },
    })
  } catch (error) {
    console.error('Dashboard error:', error)

    return res.status(500).json({
      message: 'Failed to load dashboard.',
    })
  }
}
