import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Train, Fingerprint, AlertCircle, Eye, EyeOff, ChevronRight, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authenticateFingerprint, webAuthnSupported } from '../lib/webauthn'
import { MOCK_USERS } from '../lib/mockData'
import PinInput from '../components/ui/PinInput'
import clsx from 'clsx'

const STEP = { EMPLOYEE_ID: 0, FINGERPRINT: 1, PIN: 2 }

export default function Login() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuth()

  const [step, setStep] = useState(STEP.EMPLOYEE_ID)
  const [employeeId, setEmployeeId] = useState('')
  const [pin, setPin]  = useState('')
  const [error, setError] = useState('')
  const [fingerprintStatus, setFingerprintStatus] = useState('idle') // idle | scanning | success | failed
  const [showFallback, setShowFallback] = useState(false)

  const handleIdSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!employeeId.trim()) return setError('Please enter your Employee ID.')
    const empIdRegex = /^EMP-\d{4}-[A-Z0-9]{2}$/i
    if (!empIdRegex.test(employeeId.trim())) return setError('Invalid format. Use EMP-XXXX-XX')
    setStep(STEP.FINGERPRINT)
  }

  const handleFingerprint = async () => {
    setError('')
    setFingerprintStatus('scanning')
    try {
      const user = MOCK_USERS.find(u => u.employee_id === employeeId.trim())
      const credId = user?.webauthn_credential_id ?? null
      const result = await authenticateFingerprint(credId)
      if (result.success) {
        setFingerprintStatus('success')
        await new Promise(r => setTimeout(r, 500))
        setStep(STEP.PIN)
      } else {
        setFingerprintStatus('failed')
        setError('Fingerprint not recognised. Try again or use PIN fallback.')
      }
    } catch (err) {
      setFingerprintStatus('failed')
      setError(err.message ?? 'Biometric authentication failed.')
    }
  }

  const handlePinSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (pin.length < 6) return setError('Enter your full 6-digit PIN.')
    const result = await login({ employeeId: employeeId.trim(), pin })
    if (result.success) {
      navigate('/', { replace: true })
    } else {
      setError(result.reason)
      setPin('')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      <div className="w-full max-w-sm animate-slide-up relative z-10">
        {/* Card */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">

          {/* Dark header band */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.1) 10px, rgba(255,255,255,.1) 11px)' }} />
            <div className="relative">
              <div className="w-14 h-14 bg-emerald-600 rounded-2xl mx-auto flex items-center justify-center mb-3 shadow-glow-green">
                <Train className="w-7 h-7 text-white" />
              </div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <p className="text-emerald-400 text-xxs font-bold tracking-[0.25em] uppercase">System Secure</p>
              </div>
              <p className="text-white font-bold text-lg leading-tight">Railway Access Control</p>
              <p className="text-slate-400 text-xs mt-1">Workshop Authentication System</p>
            </div>
          </div>

          {/* Form body */}
          <div className="px-6 py-7">
            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-6">
              {['ID', 'Biometric', 'PIN'].map((label, i) => (
                <div key={i} className="flex items-center gap-1 flex-1">
                  <div className={clsx(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all',
                    i < step ? 'bg-emerald-500 text-white'
                      : i === step ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-400'
                  )}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className={clsx(
                    'text-xxs font-bold uppercase tracking-wide',
                    i === step ? 'text-slate-700' : 'text-slate-300'
                  )}>{label}</span>
                  {i < 2 && <div className={clsx('flex-1 h-px', i < step ? 'bg-emerald-300' : 'bg-slate-100')} />}
                </div>
              ))}
            </div>

            {/* Error banner */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-xs font-medium">{error}</p>
              </div>
            )}

            {/* Step 0: Employee ID */}
            {step === STEP.EMPLOYEE_ID && (
              <form onSubmit={handleIdSubmit} className="space-y-4">
                <div>
                  <label htmlFor="empId" className="label">Employee ID</label>
                  <input
                    id="empId"
                    type="text"
                    placeholder="EMP-0000-A1"
                    value={employeeId}
                    onChange={e => setEmployeeId(e.target.value.toUpperCase())}
                    className="input"
                    autoComplete="username"
                    autoFocus
                  />
                  <p className="text-xxs text-slate-400 mt-1.5">Format: EMP-XXXX-XX</p>
                </div>
                <button type="submit" className="btn-primary w-full justify-center">
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <Link to="/enroll" className="text-xs text-emerald-600 hover:text-emerald-500 font-semibold transition-colors">
                    New worker? Enroll here →
                  </Link>
                </div>
              </form>
            )}

            {/* Step 1: Fingerprint */}
            {step === STEP.FINGERPRINT && (
              <div className="space-y-5">
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-600 mb-1">
                    Welcome, <span className="text-slate-900">{employeeId}</span>
                  </p>
                  <p className="text-xs text-slate-400">Place your finger on the sensor to authenticate</p>
                </div>

                {/* Fingerprint button */}
                <button
                  onClick={handleFingerprint}
                  disabled={fingerprintStatus === 'scanning' || fingerprintStatus === 'success'}
                  className={clsx(
                    'w-full flex flex-col items-center gap-3 py-8 rounded-2xl border-2 transition-all duration-300',
                    fingerprintStatus === 'scanning' && 'border-emerald-400 bg-emerald-50 animate-pulse',
                    fingerprintStatus === 'success'  && 'border-emerald-500 bg-emerald-50',
                    fingerprintStatus === 'failed'   && 'border-red-300 bg-red-50',
                    fingerprintStatus === 'idle'     && 'border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 bg-slate-50 cursor-pointer',
                  )}
                >
                  <div className={clsx(
                    'w-16 h-16 rounded-full flex items-center justify-center transition-all',
                    fingerprintStatus === 'scanning' && 'bg-emerald-100',
                    fingerprintStatus === 'success'  && 'bg-emerald-500',
                    fingerprintStatus === 'failed'   && 'bg-red-100',
                    fingerprintStatus === 'idle'     && 'bg-slate-100',
                  )}>
                    <Fingerprint className={clsx(
                      'w-8 h-8 transition-all',
                      fingerprintStatus === 'scanning' && 'text-emerald-600 animate-pulse',
                      fingerprintStatus === 'success'  && 'text-white',
                      fingerprintStatus === 'failed'   && 'text-red-500',
                      fingerprintStatus === 'idle'     && 'text-slate-400',
                    )} />
                  </div>
                  <div className="text-center">
                    <p className={clsx(
                      'text-sm font-bold',
                      fingerprintStatus === 'scanning' && 'text-emerald-700',
                      fingerprintStatus === 'success'  && 'text-emerald-600',
                      fingerprintStatus === 'failed'   && 'text-red-600',
                      fingerprintStatus === 'idle'     && 'text-slate-600',
                    )}>
                      {fingerprintStatus === 'idle'     && 'Authenticate with Fingerprint'}
                      {fingerprintStatus === 'scanning' && 'Scanning...'}
                      {fingerprintStatus === 'success'  && 'Fingerprint Verified ✓'}
                      {fingerprintStatus === 'failed'   && 'Recognition Failed'}
                    </p>
                    <p className="text-xxs text-slate-400 mt-1">Tap to authenticate</p>
                  </div>
                </button>

                {/* PIN fallback */}
                <div className="text-center space-y-2">
                  <button
                    onClick={() => { setShowFallback(!showFallback); setStep(STEP.PIN) }}
                    className="text-xs text-slate-500 hover:text-emerald-600 font-medium transition-colors underline underline-offset-2"
                  >
                    Use PIN instead
                  </button>
                </div>
                <button onClick={() => setStep(STEP.EMPLOYEE_ID)} className="text-xs text-slate-400 hover:text-slate-600 w-full text-center transition-colors">
                  ← Back
                </button>
              </div>
            )}

            {/* Step 2: PIN */}
            {step === STEP.PIN && (
              <form onSubmit={handlePinSubmit} className="space-y-5">
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-600 mb-1">Enter Your PIN</p>
                  <p className="text-xs text-slate-400">Enter your 6-digit security PIN</p>
                </div>
                <PinInput
                  value={pin}
                  onChange={setPin}
                  length={6}
                  error={!!error}
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={pin.length < 6 || isLoading}
                  className={clsx(
                    'btn-primary w-full justify-center',
                    (pin.length < 6 || isLoading) && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => { setStep(STEP.FINGERPRINT); setPin(''); setError('') }}
                  className="text-xs text-slate-400 hover:text-slate-600 w-full text-center transition-colors"
                >
                  ← Use Fingerprint
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-slate-600 text-xxs mt-4 font-medium">
          Railway Workshop Security System · v2.4.1
        </p>
      </div>
    </div>
  )
}
