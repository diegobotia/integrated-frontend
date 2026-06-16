'use client'

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: 'text' | 'textarea' | 'date'
  rows?: number
  required?: boolean
  disabled?: boolean
}

export function Field({ label, value, onChange, placeholder, type = 'text', rows = 3, required, disabled }: FieldProps) {
  return (
    <div className="field-group">
      <label className="field-label">
        {label}{required && <span style={{ color: '#dc2626', marginLeft: 2 }}>*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          className="field-input"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          style={disabled ? { background: '#f1f5f9', color: '#94a3b8', cursor: 'not-allowed' } : {}}
        />
      ) : (
        <input
          className="field-input"
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          style={disabled ? { background: '#f1f5f9', color: '#94a3b8', cursor: 'not-allowed' } : {}}
        />
      )}
    </div>
  )
}