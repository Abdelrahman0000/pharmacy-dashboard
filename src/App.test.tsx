import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('application bootstrap', () => {
  it('renders the dashboard entry page in Arabic', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Pharmora — لوحة التشغيل' })).toBeTruthy()
  })
})