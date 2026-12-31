import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import styles from './Field.module.css'
type Base = { label: string; help?: string; error?: string; id: string; required?: boolean }
type InputProps = Base & InputHTMLAttributes<HTMLInputElement>
type TextareaProps = Base & TextareaHTMLAttributes<HTMLTextAreaElement> & { as: 'textarea' }
export function Field(props: InputProps | TextareaProps) {
  if ('as' in props) {
    const { as: controlType, label, help, error, id, required, ...attributes } = props
    void controlType
    return <div className={styles.field}><label htmlFor={id}>{label}{required ? ' *' : ''}</label><textarea id={id} className={styles.control} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined} required={required} {...attributes} />{error ? <small id={`${id}-error`} role="alert">{error}</small> : help ? <small id={`${id}-help`}>{help}</small> : null}</div>
  }
  const { label, help, error, id, required, ...attributes } = props
  return <div className={styles.field}><label htmlFor={id}>{label}{required ? ' *' : ''}</label><input id={id} className={styles.control} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined} required={required} {...attributes} />{error ? <small id={`${id}-error`} role="alert">{error}</small> : help ? <small id={`${id}-help`}>{help}</small> : null}</div>
}