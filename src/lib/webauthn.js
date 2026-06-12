// ─── WebAuthn helpers ─────────────────────────────────────────────────────────
// Uses @simplewebauthn/browser for registration and authentication.
// Falls back gracefully in dev / non-HTTPS environments.

import { startRegistration, startAuthentication } from '@simplewebauthn/browser'

const RP_NAME = 'Railway Access Control'
const RP_ID = window.location.hostname

// ── Registration (Enrollment step 3) ─────────────────────────────────────────
export async function registerFingerprint(userId, employeeId) {
  // In dev / non-secure contexts simulate success
  if (!window.isSecureContext || window.location.hostname === 'placeholder') {
    await new Promise(r => setTimeout(r, 1800))
    return { credentialId: `mock-cred-${userId}-${Date.now()}`, simulated: true }
  }

  try {
    // Build a simple registration options object (normally from server)
    const options = {
      challenge: btoa(crypto.randomUUID()),
      rp: { name: RP_NAME, id: RP_ID },
      user: {
        id: btoa(userId),
        name: employeeId,
        displayName: employeeId,
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },
        { alg: -257, type: 'public-key' },
      ],
      timeout: 60000,
      attestation: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
    }

    const credential = await startRegistration(options)
    return { credentialId: credential.id, raw: credential }
  } catch (err) {
    if (err.name === 'NotAllowedError') throw new Error('Fingerprint registration was cancelled.')
    if (err.name === 'NotSupportedError') throw new Error('This device does not support biometric authentication.')
    throw err
  }
}

// ── Authentication (Login) ────────────────────────────────────────────────────
export async function authenticateFingerprint(credentialId) {
  if (!window.isSecureContext || !credentialId || credentialId.startsWith('mock-')) {
    await new Promise(r => setTimeout(r, 1400))
    return { success: true, simulated: true }
  }

  try {
    const options = {
      challenge: btoa(crypto.randomUUID()),
      rpId: RP_ID,
      allowCredentials: [{ id: credentialId, type: 'public-key' }],
      userVerification: 'required',
      timeout: 60000,
    }

    const assertion = await startAuthentication(options)
    return { success: true, raw: assertion }
  } catch (err) {
    if (err.name === 'NotAllowedError') return { success: false, reason: 'cancelled' }
    return { success: false, reason: err.message }
  }
}

export const webAuthnSupported = () =>
  typeof window !== 'undefined' &&
  window.PublicKeyCredential !== undefined &&
  typeof window.PublicKeyCredential === 'function'
