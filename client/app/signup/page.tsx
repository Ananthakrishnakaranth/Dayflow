'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { api, apiErrorMessage } from '@/lib/api'

export default function SignUpPage() {
  const { login } = useAuth()
  const [companyName, setCompanyName] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setLogoFile(file)
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!companyName.trim() || !name.trim() || !email.trim() || !phone.trim() || !password) {
      setError('Fill in all fields.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('companyName', companyName.trim())
      formData.append('name', name.trim())
      formData.append('email', email.trim())
      formData.append('phone', phone.trim())
      formData.append('password', password)
      formData.append('confirmPassword', confirmPassword)
      if (logoFile) formData.append('logo', logoFile)

      const res = await api.post('/auth/signup', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      await login(res.data.token)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create your account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-md">
        <div className="mb-8 rounded-md border border-border bg-secondary py-3 text-center text-sm text-muted-foreground font-semibold">
          Dayflow Logo
        </div>

        <form onSubmit={handleSignUp} noValidate>
          <label htmlFor="companyName" className="mb-2 block text-sm font-semibold text-foreground">
            Company Name
          </label>
          <input
            id="companyName"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mb-4 w-full rounded-md border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            placeholder="Your company name"
          />

          <label htmlFor="name" className="mb-2 block text-sm font-semibold text-foreground">
            Your Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mb-4 w-full rounded-md border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            placeholder="John Doe"
          />

          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-foreground">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-md border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            placeholder="you@company.com"
          />

          <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-foreground">
            Phone
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mb-4 w-full rounded-md border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground transition-colors"
            placeholder="+1 (555) 000-0000"
          />

          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-foreground">
            Password
          </label>
          <div className="relative mb-4">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary px-3 py-2.5 pr-10 text-sm text-foreground outline-none focus:border-foreground transition-colors"
              placeholder="••••••••"
              autoComplete="new-password"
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

          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-foreground">
            Confirm Password
          </label>
          <div className="relative mb-4">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-secondary px-3 py-2.5 pr-10 text-sm text-foreground outline-none focus:border-foreground transition-colors"
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <label htmlFor="logo" className="mb-2 block text-sm font-semibold text-foreground">
            Company Logo (Optional)
          </label>
          <input
            id="logo"
            type="file"
            onChange={handleLogoChange}
            accept="image/*"
            className="mb-4 w-full text-sm text-muted-foreground file:mr-4 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-semibold file:text-foreground hover:file:bg-card cursor-pointer"
          />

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
            {submitting ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/signin" className="text-foreground hover:underline font-semibold decoration-2">
            Sign in
          </Link>
        </p>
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
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.88 5.24A9.955 9.955 0 0 1 12 5c7 0 11 7 11 7a13.986 13.986 0 0 1-1.67 2.68m-2.12 2.12a9.977 9.977 0 0 1-2.21 1.84" />
      <path d="M1 1l22 22" />
    </svg>
  )
}
