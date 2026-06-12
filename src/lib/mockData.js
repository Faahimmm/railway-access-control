import { subMinutes, subHours, subDays, format } from 'date-fns'

const now = new Date()
const ts = (offset) => {
  if (offset.m) return subMinutes(now, offset.m).toISOString()
  if (offset.h) return subHours(now, offset.h).toISOString()
  if (offset.d) return subDays(now, offset.d).toISOString()
  return now.toISOString()
}

// ─── Users ────────────────────────────────────────────────────────────────────
export const MOCK_USERS = [
  {
    id: 'usr-001',
    full_name: 'James Okafor',
    employee_id: 'EMP-4821-A1',
    department: 'Mechanical',
    role: 'admin',
    status: 'approved',
    pin_hash: '123456',
    webauthn_credential_id: 'mock-cred-usr-001',
    created_at: ts({ d: 120 }),
    avatar: 'JO',
  },
  {
    id: 'usr-002',
    full_name: 'Amara Nwosu',
    employee_id: 'EMP-3310-B2',
    department: 'Electrical',
    role: 'worker',
    status: 'approved',
    pin_hash: '654321',
    webauthn_credential_id: 'mock-cred-usr-002',
    created_at: ts({ d: 90 }),
    avatar: 'AN',
  },
  {
    id: 'usr-003',
    full_name: 'Samuel Adeyemi',
    employee_id: 'EMP-2205-C3',
    department: 'Signal',
    role: 'worker',
    status: 'approved',
    pin_hash: '111222',
    webauthn_credential_id: 'mock-cred-usr-003',
    created_at: ts({ d: 60 }),
    avatar: 'SA',
  },
  {
    id: 'usr-004',
    full_name: 'Fatima Ibrahim',
    employee_id: 'EMP-1198-D4',
    department: 'Track Maintenance',
    role: 'worker',
    status: 'approved',
    pin_hash: '999888',
    webauthn_credential_id: 'mock-cred-usr-004',
    created_at: ts({ d: 45 }),
    avatar: 'FI',
  },
  {
    id: 'usr-005',
    full_name: 'Chukwuemeka Eze',
    employee_id: 'EMP-0074-E5',
    department: 'Civil',
    role: 'worker',
    status: 'pending',
    pin_hash: null,
    webauthn_credential_id: null,
    created_at: ts({ h: 5 }),
    avatar: 'CE',
  },
  {
    id: 'usr-006',
    full_name: 'Ngozi Okeke',
    employee_id: 'EMP-5543-F6',
    department: 'Mechanical',
    role: 'worker',
    status: 'pending',
    pin_hash: null,
    webauthn_credential_id: null,
    created_at: ts({ h: 12 }),
    avatar: 'NO',
  },
  {
    id: 'usr-007',
    full_name: 'Bello Musa',
    employee_id: 'EMP-6612-G7',
    department: 'Electrical',
    role: 'worker',
    status: 'rejected',
    pin_hash: null,
    webauthn_credential_id: null,
    created_at: ts({ d: 10 }),
    avatar: 'BM',
  },
]

// ─── Departments & Rooms ──────────────────────────────────────────────────────
export const DEPARTMENTS = [
  'Mechanical',
  'Electrical',
  'Signal',
  'Track Maintenance',
  'Civil',
]

export const ROOMS_BY_DEPT = {
  Mechanical:        ['Workshop A', 'Workshop B', 'Maintenance Bay 1'],
  Electrical:        ['Control Room', 'Panel Room', 'Relay Bay'],
  Signal:            ['Signal Lab', 'Testing Room', 'Equipment Room'],
  'Track Maintenance': ['Tool Store', 'Field Operations', 'Inspection Bay'],
  Civil:             ['Design Office', 'Materials Store', 'Site Office'],
}

// ─── Devices ──────────────────────────────────────────────────────────────────
const buildDevices = () => {
  const devices = []
  let idx = 1
  for (const [dept, rooms] of Object.entries(ROOMS_BY_DEPT)) {
    for (const room of rooms) {
      const roomSlug = room.replace(/\s+/g, '-').toLowerCase()
      devices.push(
        {
          id: `dev-${idx++}`,
          name: 'Room Light',
          room,
          department: dept,
          status: Math.random() > 0.4 ? 'on' : 'off',
          usage_hours: +(Math.random() * 800 + 100).toFixed(1),
          last_changed_by: 'James Okafor',
          last_changed_at: ts({ m: Math.floor(Math.random() * 120) }),
        },
        {
          id: `dev-${idx++}`,
          name: 'Room Motor',
          room,
          department: dept,
          status: Math.random() > 0.5 ? 'running' : 'stopped',
          usage_hours: +(Math.random() * 500 + 50).toFixed(1),
          last_changed_by: 'Amara Nwosu',
          last_changed_at: ts({ m: Math.floor(Math.random() * 180) }),
        },
        {
          id: `dev-${idx++}`,
          name: 'Room Door',
          room,
          department: dept,
          status: Math.random() > 0.6 ? 'unlocked' : 'locked',
          usage_hours: +(Math.random() * 1200 + 200).toFixed(1),
          last_changed_by: 'Samuel Adeyemi',
          last_changed_at: ts({ m: Math.floor(Math.random() * 60) }),
        }
      )
    }
  }
  return devices
}

export const MOCK_DEVICES = buildDevices()

// ─── Access Logs ──────────────────────────────────────────────────────────────
export const MOCK_LOGS = [
  {
    id: 'log-001',
    user_id: 'usr-002',
    user_name: 'Amara Nwosu',
    employee_id: 'EMP-3310-B2',
    avatar: 'AN',
    action: 'Door Unlocked',
    device_id: 'dev-4',
    device_name: 'Room Door — Control Room',
    result: 'success',
    details: 'Biometric + PIN authenticated. Door unlocked for access.',
    timestamp: ts({ m: 8 }),
  },
  {
    id: 'log-002',
    user_id: null,
    user_name: 'Unknown',
    employee_id: 'N/A',
    avatar: '??',
    action: 'Unauthorized Access Attempt',
    device_id: 'dev-7',
    device_name: 'Room Door — Signal Lab',
    result: 'failed',
    details: 'Fingerprint mismatch. 3 consecutive failed attempts detected.',
    timestamp: ts({ m: 22 }),
  },
  {
    id: 'log-003',
    user_id: 'usr-001',
    user_name: 'James Okafor',
    employee_id: 'EMP-4821-A1',
    avatar: 'JO',
    action: 'Light Turned On',
    device_id: 'dev-1',
    device_name: 'Room Light — Workshop A',
    result: 'success',
    details: 'Device toggled on via dashboard.',
    timestamp: ts({ m: 35 }),
  },
  {
    id: 'log-004',
    user_id: 'usr-003',
    user_name: 'Samuel Adeyemi',
    employee_id: 'EMP-2205-C3',
    avatar: 'SA',
    action: 'Motor Started',
    device_id: 'dev-8',
    device_name: 'Room Motor — Signal Lab',
    result: 'success',
    details: 'Motor started. Scheduled maintenance cycle initiated.',
    timestamp: ts({ h: 1 }),
  },
  {
    id: 'log-005',
    user_id: 'usr-004',
    user_name: 'Fatima Ibrahim',
    employee_id: 'EMP-1198-D4',
    avatar: 'FI',
    action: 'Login Success',
    device_id: null,
    device_name: null,
    result: 'success',
    details: 'Successfully authenticated via biometric + PIN.',
    timestamp: ts({ h: 2 }),
  },
  {
    id: 'log-006',
    user_id: null,
    user_name: 'Unknown',
    employee_id: 'EMP-9999-ZZ',
    avatar: '??',
    action: 'Login Failed',
    device_id: null,
    device_name: null,
    result: 'failed',
    details: 'Invalid Employee ID provided. No matching record found.',
    timestamp: ts({ h: 3 }),
  },
  {
    id: 'log-007',
    user_id: 'usr-001',
    user_name: 'James Okafor',
    employee_id: 'EMP-4821-A1',
    avatar: 'JO',
    action: 'User Approved',
    device_id: null,
    device_name: null,
    result: 'success',
    details: 'Admin approved enrollment for EMP-2205-C3 (Samuel Adeyemi).',
    timestamp: ts({ h: 5 }),
  },
  {
    id: 'log-008',
    user_id: 'usr-002',
    user_name: 'Amara Nwosu',
    employee_id: 'EMP-3310-B2',
    avatar: 'AN',
    action: 'Door Locked',
    device_id: 'dev-4',
    device_name: 'Room Door — Control Room',
    result: 'success',
    details: 'Door re-locked after work completion.',
    timestamp: ts({ h: 6 }),
  },
  {
    id: 'log-009',
    user_id: 'usr-003',
    user_name: 'Samuel Adeyemi',
    employee_id: 'EMP-2205-C3',
    avatar: 'SA',
    action: 'Light Turned Off',
    device_id: 'dev-7',
    device_name: 'Room Light — Signal Lab',
    result: 'success',
    details: 'Lights switched off at end of shift.',
    timestamp: ts({ d: 1 }),
  },
  {
    id: 'log-010',
    user_id: 'usr-004',
    user_name: 'Fatima Ibrahim',
    employee_id: 'EMP-1198-D4',
    avatar: 'FI',
    action: 'Motor Stopped',
    device_id: 'dev-11',
    device_name: 'Room Motor — Tool Store',
    result: 'success',
    details: 'Motor halted after maintenance window.',
    timestamp: ts({ d: 1 }),
  },
  {
    id: 'log-011',
    user_id: null,
    user_name: 'Unknown',
    employee_id: 'N/A',
    avatar: '??',
    action: 'Unauthorized Access Attempt',
    device_id: 'dev-1',
    device_name: 'Room Door — Workshop A',
    result: 'failed',
    details: 'PIN brute-force detected. Account temporarily locked.',
    timestamp: ts({ d: 2 }),
  },
  {
    id: 'log-012',
    user_id: 'usr-001',
    user_name: 'James Okafor',
    employee_id: 'EMP-4821-A1',
    avatar: 'JO',
    action: 'System Restart',
    device_id: null,
    device_name: null,
    result: 'success',
    details: 'Scheduled system restart completed successfully.',
    timestamp: ts({ d: 3 }),
  },
  {
    id: 'log-013',
    user_id: 'usr-002',
    user_name: 'Amara Nwosu',
    employee_id: 'EMP-3310-B2',
    avatar: 'AN',
    action: 'Login Success',
    device_id: null,
    device_name: null,
    result: 'success',
    details: 'Authenticated via PIN fallback (fingerprint reader offline).',
    timestamp: ts({ d: 4 }),
  },
]

// ─── Weather ──────────────────────────────────────────────────────────────────
export const MOCK_WEATHER = {
  temperature: 24,
  humidity: 62,
  hvac_status: 'active',
  condition: 'Optimal',
  last_updated: ts({ m: 3 }),
}

// ─── Summary Stats ────────────────────────────────────────────────────────────
export const getMockStats = (devices) => {
  const total = devices.length
  const active = devices.filter(d =>
    d.status === 'on' || d.status === 'running' || d.status === 'unlocked'
  ).length
  const pct = total > 0 ? Math.round((active / total) * 100) : 0
  const rooms = [...new Set(devices.map(d => d.room))].length
  return { total, active, pct, rooms }
}
