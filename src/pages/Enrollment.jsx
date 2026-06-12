import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Train, ShieldCheck, ChevronRight, ChevronLeft,
  Fingerprint, AlertCircle, CheckCircle, Clock, User
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { registerFingerprint, webAuthnSupported } from '../lib/webauthn'
import { DEPARTMENTS } from '../lib/mockData'
import PinInput from '../components/ui/PinInput'
import clsx from 'clsx'

const TOTAL_STEPS = 3
const EMP_ID_REGEX = /^EMP-\d{4}-[A-Z0-9]{2}$/i

export default function Enrollment() {
  const navigate = useNavigate()
  const { enroll, isLoading } = useAuth()

  const [step, setStep]   = useState(1)
  const [error, setError] = useState('')
  const [done, setDone]   = useState(false)

  // Step 1 fields
  const [fullName,    setFullName]    = useState('')
  const [employeeId,  setEmployeeId]  = useState('')
  const [department,  setDepartment]  = useState('')

  // Step 2 fields
  const [pin,         setPin]         = useState('')
  const [confirmPin,  setConfirmPin]  = useState('')

  // Step 3 fields
  const [fpStatus,    setFpStatus]    = useState('idle') // idle | scanning | success | error
  const [credentialId, setCredentialId] = useState(null)
  const [enrolledUser, setEnrolledUser] = useState(null)

  // ── Step validation ────────────────────────────────────────────────────────
  const validateStep1 = () => {
    if (!fullName.trim() || fullName.trim().length < 2) return 'Please enter your full name.'
    if (!EMP_ID_REGEX.test(employeeId.trim())) return 'Employee ID must be in EMP-XXXX-XX format.'
    if (!department) return 'Please select your department.'
    return null
  }

  const validateStep2 = () => {
    if (pin.length < 6)  return 'PIN must be exactly 6 digits.'
    if (pin !== confirmPin) return 'PINs do not match. Please try again.'
    return null
  }

  // ── Navigation ─────────────────────────────────────────────────────────────
  const goNext = () => {
    setError('')
    if (step === 1) {
      const err = validateStep1()
      if (err) return setError(err)
    }
    if (step === 2) {
      const err = validateStep2()
      if (err) return setError(err)
    }
    setStep(s => s + 1)
  }

  const goBack = () => { setError(''); setStep(s => s - 1) }

  // ── Fingerprint registration ───────────────────────────────────────────────
  const handleRegisterFp = async () => {
    setError('')
    setFpStatus('scanning')
    try {
      const tmpId = `tmp-${Date.now()}`
      const result = await registerFingerprint(tmpId, employeeId.trim())
      setCredentialId(result.credentialId)
      setFpStatus('success')
    } catch (err) {
      setFpStatus('error')
      setError(err.message ?? 'Fingerprint registration failed.')
    }
  }

  // ── Final submission ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setError('')
    if (fpStatus !== 'success') return setError('Please complete fingerprint registration first.')
    const result = await enroll({
      fullName: fullName.trim(),
      employeeId: employeeId.trim().toUpperCase(),
      department,
      pin,
      credentialId,
    })
    if (result.success) {
      setEnrolledUser(result.user)
      setDone(true)
    } else {
      setError(result.reason)
    }
  }

  // ── Confirmation screen ────────────────────────────────────────────────────
  if (done && enrolledUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="w-full max-w-sm animate-slide-up">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl text-center">
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-8">
              <div className="w-16 h-16 bg-amber-500 rounded-full mx-auto flex items-center justify-center mb-3">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-1">Enrollment Submitted</p>
              <p className="text-white font-bold text-xl">Pending Approval</p>
            </div>
            <div className="px-6 py-7 space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <p className="text-amber-800 text-sm font-semibold mb-3">Your request has been sent to an administrator for review.</p>
                <div className="space-y-2 text-left">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Name</span>
                    <span className="text-slate-800 font-bold">{enrolledUser.full_name}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Employee ID</span>
                    <span className="text-slate-800 font-bold font-mono">{enrolledUser.employee_id}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Department</span>
                    <span className="text-slate-800 font-bold">{enrolledUser.department}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">Status</span>
                    <span className="text-amber-600 font-bold">⏳ Pending</span>
                  </div>
                </div>
              </div>
              <p className="text-slate-400 text-xs">You will be notified once your account is approved. Return to login after approval.</p>
              <Link to="/login" className="btn-primary w-full justify-center">
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Enrollment Form ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      <div className="w-full max-w-sm animate-slide-up relative z-10">
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">

          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-6 text-center relative overflow-hidden">
            <div className="relative">
              <div className="w-12 h-12 bg-emerald-600 rounded-2xl mx-auto flex items-center justify-center mb-2 shadow-glow-green">
                <Train className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <p className="text-emerald-400 text-xxs font-bold tracking-widest uppercase">New Worker Enrollment</p>
              </div>
              <p className="text-white font-bold text-base">Create Your Account</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="px-6 pt-5">
            <div className="flex items-center gap-1 mb-1">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <div
                  key={i}
                  className={clsx(
                    'h-1.5 flex-1 rounded-full transition-all duration-300',
                    i + 1 <= step ? 'bg-emerald-500' : 'bg-slate-100'
                  )}
                />
              ))}
            </div>
            <div className="flex justify-between text-xxs text-slate-400 font-medium">
              <span className={step >= 1 ? 'text-emerald-600 font-bold' : ''}>Identification</span>
              <span className={step >= 2 ? 'text-emerald-600 font-bold' : ''}>PIN Setup</span>
              <span className={step >= 3 ? 'text-emerald-600 font-bold' : ''}>Fingerprint</span>
            </div>
          </div>

          <div className="px-6 py-5">
            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-xs font-medium">{error}</p>
              </div>
            )}

            {/* ── Step 1: Personal Identification ────────────────────────── */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label htmlFor="fullName" className="label">Full Name</label>
                  <input
                    id="fullName" type="text" placeholder="John Doe"
                    value={fullName} onChange={e => setFullName(e.target.value)}
                    className="input" autoFocus
                  />
                </div>
                <div>
                  <label htmlFor="empId" className="label">Employee ID</label>
                  <input
                    id="empId" type="text" placeholder="EMP-0000-A1"
                    value={employeeId} onChange={e => setEmployeeId(e.target.value.toUpperCase())}
                    className="input font-mono"
                  />
                  <p className="text-xxs text-slate-400 mt-1">Format: EMP-XXXX-XX</p>
                </div>
                <div>
                  <label htmlFor="dept" className="label">Department</label>
                  <select
                    id="dept" value={department} onChange={e => setDepartment(e.target.value)}
                    className="select"
                  >
                    <option value="">Select department...</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* ── Step 2: PIN Setup ───────────────────────────────────────── */}
            {step === 2 && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <label className="label text-center block mb-3">Create 6-Digit PIN</label>
                  <PinInput value={pin} onChange={setPin} length={6} error={!!error} />
                </div>
                <div>
                  <label className="label text-center block mb-3">Confirm PIN</label>
                  <PinInput value={confirmPin} onChange={setConfirmPin} length={6} error={!!error && pin !== confirmPin} />
                </div>
                {pin.length === 6 && confirmPin.length === 6 && pin === confirmPin && (
                  <div className="flex items-center gap-2 justify-center text-emerald-600">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-xs font-semibold">PINs match!</span>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 3: Fingerprint ─────────────────────────────────────── */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-center text-sm text-slate-500">
                  Register your fingerprint for quick biometric login
                </p>

                <button
                  onClick={handleRegisterFp}
                  disabled={fpStatus === 'scanning' || fpStatus === 'success'}
                  className={clsx(
                    'w-full flex flex-col items-center gap-3 py-7 rounded-2xl border-2 transition-all duration-300',
                    fpStatus === 'scanning' && 'border-emerald-400 bg-emerald-50 animate-pulse-slow',
                    fpStatus === 'success'  && 'border-emerald-500 bg-emerald-50 cursor-default',
                    fpStatus === 'error'    && 'border-red-300 bg-red-50 cursor-pointer',
                    fpStatus === 'idle'     && 'border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 bg-slate-50 cursor-pointer',
                  )}
                >
                  <div className={clsx(
                    'w-16 h-16 rounded-full flex items-center justify-center transition-all',
                    fpStatus === 'scanning' && 'bg-emerald-100',
                    fpStatus === 'success'  && 'bg-emerald-500',
                    fpStatus === 'error'    && 'bg-red-100',
                    fpStatus === 'idle'     && 'bg-slate-100',
                  )}>
                    <Fingerprint className={clsx(
                      'w-8 h-8 transition-all',
                      fpStatus === 'scanning' && 'text-emerald-600',
                      fpStatus === 'success'  && 'text-white',
                      fpStatus === 'error'    && 'text-red-500',
                      fpStatus === 'idle'     && 'text-slate-400',
                    )} />
                  </div>
                  <div className="text-center">
                    <p className={clsx(
                      'text-sm font-bold',
                      fpStatus === 'idle'     && 'text-slate-600',
                      fpStatus === 'scanning' && 'text-emerald-700',
                      fpStatus === 'success'  && 'text-emerald-600',
                      fpStatus === 'error'    && 'text-red-600',
                    )}>
                      {fpStatus === 'idle'     && 'Tap to Register Fingerprint'}
                      {fpStatus === 'scanning' && 'Place finger on sensor...'}
                      {fpStatus === 'success'  && '✓ Fingerprint Registered!'}
                      {fpStatus === 'error'    && 'Failed — Tap to Retry'}
                    </p>
                    {fpStatus === 'idle' && (
                      <p className="text-xxs text-slate-400 mt-1">
                        {webAuthnSupported() ? 'Biometric sensor ready' : 'Simulated in dev mode'}
                      </p>
                    )}
                  </div>
                </button>

                {fpStatus === 'success' && (
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="btn-primary w-full justify-center"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : 'Submit Enrollment'}
                  </button>
                )}
              </div>
            )}

            {/* Navigation buttons */}
            <div className={clsx('flex gap-3 mt-5', step === 1 ? 'justify-end' : 'justify-between')}>
              {step > 1 && (
                <button onClick={goBack} className="btn-secondary">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              {step < TOTAL_STEPS && (
                <button onClick={goNext} className="btn-primary ml-auto">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Back to login */}
            <div className="text-center mt-4">
              <Link to="/login" className="text-xxs text-slate-400 hover:text-slate-600 transition-colors">
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
