import { useId } from 'react';

interface InputFieldProps {
  label: string;
  type?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: string;
  min?: string;
  max?: string;
  suffix?: string;
  error?: string;
  required?: boolean;
}

export default function InputField({ label, type = 'number', value, onChange, placeholder, step, min, max, suffix, error, required }: InputFieldProps) {
  const id = useId();
  return (
    <div style={{ minWidth: 0 }}>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          fontSize: '.8rem',
          fontWeight: 700,
          color: 'var(--k-text)',
          marginBottom: '.375rem',
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        {label}{suffix && <span style={{ color: 'var(--k-text-muted)' }}> ({suffix})</span>}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : undefined}
        type={type}
        value={value}
        step={step}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          minHeight: 44,
          padding: '.625rem .875rem',
          borderRadius: '.5rem',
          border: '1.5px solid',
          borderColor: error ? 'var(--k-field-invalid)' : 'var(--k-field-border)',
          background: 'var(--k-bg-elevated)',
          color: 'var(--k-text)',
          fontSize: '1rem',
          fontFamily: "'Mulish', sans-serif",
          boxSizing: 'border-box',
        }}
      />
      {error && (
        <span id={id + '-error'} style={{ display: 'block', marginTop: '.375rem', fontSize: '.875rem', fontWeight: 600 }}>
          {error}
        </span>
      )}
    </div>
  );
}
