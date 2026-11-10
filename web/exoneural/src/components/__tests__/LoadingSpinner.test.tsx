import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import LoadingSpinner from '../LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renders with default message', () => {
    render(<LoadingSpinner />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('renders with custom message', () => {
    render(<LoadingSpinner message="Custom loading message" />)
    expect(screen.getByText('Custom loading message')).toBeInTheDocument()
  })

  it('renders with different sizes', () => {
    const { container, rerender } = render(<LoadingSpinner size="sm" />)
    expect(container.querySelector('svg')).toHaveClass('w-4', 'h-4')

    rerender(<LoadingSpinner size="md" />)
    expect(container.querySelector('svg')).toHaveClass('w-8', 'h-8')

    rerender(<LoadingSpinner size="lg" />)
    expect(container.querySelector('svg')).toHaveClass('w-12', 'h-12')
  })
})
