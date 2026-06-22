'use client'

import type { ChangeEvent } from 'react'

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: 'text' | 'textarea' | 'date'
  rows?: number
  required?: boolean
  disabled?: boolean
  invalid?: boolean
  error?: string
}

export function Field({ label, value, onChange, placeholder, type = 'text', rows = 3, required, disabled, invalid, error }: FieldProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const nextValue = e.target.value
    onChange(type === 'date' ? nextValue : nextValue.toUpperCase())
  }

  return (
    <div className="field-group">
      <label className="field-label">
        {label}{required && <span style={{ color: '#dc2626', marginLeft: 2 }}>*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          className="field-input"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          spellCheck={true}
          lang="es"
          style={{
            ...(disabled ? { background: '#f1f5f9', color: '#94a3b8', cursor: 'not-allowed' } : {}),
            ...(invalid ? { borderColor: '#dc2626', boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)' } : {}),
          }}
        />
      ) : (
        <input
          className="field-input"
          type={type}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          spellCheck={true}
          lang="es"
          style={{
            ...(disabled ? { background: '#f1f5f9', color: '#94a3b8', cursor: 'not-allowed' } : {}),
            ...(invalid ? { borderColor: '#dc2626', boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)' } : {}),
          }}
        />
      )}
      {invalid && error && <div style={{ marginTop: 4, color: '#dc2626', fontSize: 11, fontWeight: 700 }}>{error}</div>}
    </div>
  )
}
