import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'
import styles from './Field.module.css'
type Base = { label: string; help?: string; error?: string; id: string; required?: boolean }
type InputProps = Base & InputHTMLAttributes<HTMLInputElement>
type TextareaProps = Base & TextareaHTMLAttributes<HTMLTextAreaElement> & { as: 'textarea' }
export function Field(props: InputProps | TextareaProps) {
  const { label, help, error, id, required } = props
  const control = 'as' in props ? <textarea id={id} className={styles.control} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined} required={required} {...props} /> : <input id={id} className={styles.control} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined} required={required} {...props} />
  return <div className={styles.field}><label htmlFor={id}>{label}{required ? ' *' : ''}</label>{control}{error ? <small id={`${id}-error`} role="alert">{error}</small> : help ? <small id={`${id}-help`}>{help}</small> : null}</div>
}
