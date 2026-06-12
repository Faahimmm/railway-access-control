import { useRef, useEffect } from 'react'

export default function PinInput({ value = '', onChange, length = 6, disabled = false, error = false }) {
  const refs = useRef([])

  const handleChange = (i, e) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1)
    const arr = value.split('')
    arr[i] = char
    const next = arr.join('').slice(0, length)
    onChange(next)
    if (char && i < length - 1) refs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      const arr = value.split('')
      if (!arr[i] && i > 0) {
        arr[i - 1] = ''
        onChange(arr.join(''))
        refs.current[i - 1]?.focus()
      } else {
        arr[i] = ''
        onChange(arr.join(''))
      }
    }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus()
  }

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (paste) onChange(paste)
    e.preventDefault()
  }

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={el => refs.current[i] = el}
          type="password"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ''}
          disabled={disabled}
          onChange={e => handleChange(i, e)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`
            w-11 h-13 text-center text-xl font-bold rounded-xl border-2 transition-all duration-200
            focus:outline-none focus:scale-105
            ${error
              ? 'border-red-400 bg-red-50 text-red-600 focus:border-red-500'
              : 'border-slate-200 bg-slate-50 text-slate-800 focus:border-emerald-500 focus:bg-white'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${value[i] ? 'border-emerald-400 bg-emerald-50' : ''}
          `}
          style={{ height: '3.25rem' }}
        />
      ))}
    </div>
  )
}
