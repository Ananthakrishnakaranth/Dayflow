'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { api, apiErrorMessage } from '@/lib/api'

export default function SignInPage() {
  const { login } = useAuth()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!loginId.trim() || !password) {
      setError('Enter your login ID or email and password.')
      return
    }

    setSubmitting(true)
    try {
      const res = await api.post('/auth/signin', { loginId: loginId.trim(), password })
      await login(res.data.token)
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid login credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-8 shadow-md">
        <div className="mb-8 rounded-md border border-border bg-secondary py-3 text-center text-sm text-muted-foreground font-semibold">
          Dayflow
        </div>

        <form onSubmit={handleSignIn} noValidate>
          <label htmlFor="loginId" className="mb-2 block text-sm font-semibold text-foreground">
            Login ID / Email
          </label>
          <input
            id="loginId"
            type="text"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            className="mb-5 w-full rounded-md border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            placeholder="OIJODO20220001 or you@company.com"
            autoComplete="username"
          />

          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-foreground">
            Password
          </label>
          <div className="relative mb-2">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary px-3 py-2.5 pr-10 text-sm text-foreground outline-none focus:border-foreground transition-colors"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          {error && (
            <p role="alert" className="mb-3 text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 w-full rounded-md bg-foreground py-2.5 text-sm font-medium text-background transition hover:bg-neutral-800 shadow disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A11 11 0 0 1 12 5c7 0 11 7 11 7a17.6 17.6 0 0 1-3.6 4.4M6.2 6.6A17.7 17.7 0 0 0 1 12s4 7 11 7a10.6 10.6 0 0 0 4.2-.9" />
      <path d="M9.5 9.5A3 3 0 0 0 12 15a3 3 0 0 0 2.5-1.3" />
    </svg>
  )
}
