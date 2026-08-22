'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SignUpPage() {
  const router = useRouter()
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

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setLogoFile(file)
  }

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!companyName.trim() || !name.trim() || !email.trim() || !phone.trim() || !password) {
      setError('Fill in all fields.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    // TODO: wire up your account-creation call here
    console.log('Sign up', { companyName, name, email, phone, password, logoFile })
    
    // Redirect to home page after successful signup
    router.push('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-neutral-950 p-8">
        <div className="mb-8 rounded-md border border-neutral-800 bg-neutral-900 py-3 text-center text-sm text-neutral-400">
          App / Web Logo
        </div>

        <form onSubmit={handleSignUp} noValidate>
          <label htmlFor="companyName" className="mb-2 block text-sm text-neutral-300">
            Company Name
          </label>
          <input
            id="companyName"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
            placeholder="Your company name"
          />

          <label htmlFor="name" className="mb-2 block text-sm text-neutral-300">
            Your Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
            placeholder="John Doe"
          />

          <label htmlFor="email" className="mb-2 block text-sm text-neutral-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
            placeholder="you@company.com"
          />

          <label htmlFor="phone" className="mb-2 block text-sm text-neutral-300">
            Phone
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mb-4 w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-sm text-neutral-100 outline-none focus:border-violet-500"
            placeholder="+1 (555) 000-0000"
          />

          <label htmlFor="password" className="mb-2 block text-sm text-neutral-300">
            Password
          </label>
          <div className="relative mb-4">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 pr-10 text-sm text-neutral-100 outline-none focus:border-violet-500"
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <label htmlFor="confirmPassword" className="mb-2 block text-sm text-neutral-300">
            Confirm Password
          </label>
          <div className="relative mb-4">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2.5 pr-10 text-sm text-neutral-100 outline-none focus:border-violet-500"
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
            >
              {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <label htmlFor="logo" className="mb-2 block text-sm text-neutral-300">
            Company Logo (Optional)
          </label>
          <input
            id="logo"
            type="file"
            onChange={handleLogoChange}
            accept="image/*"
            className="mb-4 w-full text-sm text-neutral-400 file:mr-4 file:rounded-md file:border file:border-neutral-700 file:bg-neutral-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-neutral-300 hover:file:bg-neutral-800"
          />

          {error && (
            <p role="alert" className="mb-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded-md bg-violet-600 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
          >
            Sign up
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Already have an account?{' '}
          <Link href="/signin" className="text-violet-400 hover:underline">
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
