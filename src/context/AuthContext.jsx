import { createContext, useContext, useState, useCallback } from 'react'
import { MOCK_USERS, MOCK_LOGS } from '../lib/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async ({ employeeId, pin }) => {
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 600)) // simulate network

    const user = MOCK_USERS.find(
      u => u.employee_id === employeeId && u.status === 'approved'
    )

    if (!user) {
      setIsLoading(false)
      // log failed attempt
      MOCK_LOGS.unshift({
        id: `log-fail-${Date.now()}`,
        user_id: null,
        user_name: 'Unknown',
        employee_id: employeeId || 'N/A',
        avatar: '??',
        action: 'Login Failed',
        device_id: null,
        device_name: null,
        result: 'failed',
        details: `No approved account found for Employee ID: ${employeeId}`,
        timestamp: new Date().toISOString(),
      })
      return { success: false, reason: 'No approved account found for this Employee ID.' }
    }

    if (user.status === 'pending') {
      setIsLoading(false)
      return { success: false, reason: 'Your enrollment is pending admin approval.' }
    }

    // PIN check (mock: just compare plain strings for demo)
    if (pin && user.pin_hash && pin !== user.pin_hash) {
      setIsLoading(false)
      MOCK_LOGS.unshift({
        id: `log-fail-${Date.now()}`,
        user_id: user.id,
        user_name: user.full_name,
        employee_id: user.employee_id,
        avatar: user.avatar,
        action: 'Login Failed',
        device_id: null,
        device_name: null,
        result: 'failed',
        details: 'Incorrect PIN entered.',
        timestamp: new Date().toISOString(),
      })
      return { success: false, reason: 'Incorrect PIN. Please try again.' }
    }

    // Success
    const userWithLogin = { ...user, last_login: new Date().toISOString() }
    MOCK_LOGS.unshift({
      id: `log-ok-${Date.now()}`,
      user_id: user.id,
      user_name: user.full_name,
      employee_id: user.employee_id,
      avatar: user.avatar,
      action: 'Login Success',
      device_id: null,
      device_name: null,
      result: 'success',
      details: 'Successfully authenticated via biometric + PIN.',
      timestamp: new Date().toISOString(),
    })
    setCurrentUser(userWithLogin)
    setIsLoading(false)
    return { success: true, user: userWithLogin }
  }, [])

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setCurrentUser(null)
  }, [])

  // ── Enroll new user ────────────────────────────────────────────────────────
  const enroll = useCallback(async ({ fullName, employeeId, department, pin, credentialId }) => {
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 800))

    // Check duplicate
    const exists = MOCK_USERS.find(u => u.employee_id === employeeId)
    if (exists) {
      setIsLoading(false)
      return { success: false, reason: 'An account with this Employee ID already exists.' }
    }

    const newUser = {
      id: `usr-new-${Date.now()}`,
      full_name: fullName,
      employee_id: employeeId,
      department,
      role: 'worker',
      status: 'pending',
      pin_hash: pin,
      webauthn_credential_id: credentialId,
      created_at: new Date().toISOString(),
      avatar: fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
    }

    MOCK_USERS.push(newUser)
    setIsLoading(false)
    return { success: true, user: newUser }
  }, [])

  // ── Admin approve/reject ───────────────────────────────────────────────────
  const approveUser = useCallback((userId) => {
    const idx = MOCK_USERS.findIndex(u => u.id === userId)
    if (idx >= 0) {
      MOCK_USERS[idx] = { ...MOCK_USERS[idx], status: 'approved' }
      MOCK_LOGS.unshift({
        id: `log-approve-${Date.now()}`,
        user_id: currentUser?.id,
        user_name: currentUser?.full_name,
        employee_id: currentUser?.employee_id,
        avatar: currentUser?.avatar,
        action: 'User Approved',
        device_id: null,
        device_name: null,
        result: 'success',
        details: `Admin approved enrollment for ${MOCK_USERS[idx].employee_id} (${MOCK_USERS[idx].full_name}).`,
        timestamp: new Date().toISOString(),
      })
    }
  }, [currentUser])

  const rejectUser = useCallback((userId) => {
    const idx = MOCK_USERS.findIndex(u => u.id === userId)
    if (idx >= 0) {
      MOCK_USERS[idx] = { ...MOCK_USERS[idx], status: 'rejected' }
    }
  }, [])

  return (
    <AuthContext.Provider value={{
      currentUser,
      isLoading,
      login,
      logout,
      enroll,
      approveUser,
      rejectUser,
      isAdmin: currentUser?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
