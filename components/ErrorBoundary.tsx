'use client'

import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bio-dark flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            <div className="border border-red-500 bg-red-500/10 p-6 rounded">
              <h2 className="text-red-500 font-mono text-xl mb-4">
                SYSTEM ERROR
              </h2>
              <p className="text-red-400 text-sm font-mono mb-4">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 border border-bio-green text-bio-green hover:bg-bio-green hover:text-black transition-colors text-sm font-mono"
              >
                RESTART SYSTEM
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}