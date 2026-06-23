'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '@/components/eleguard/Navbar'
import Footer from '@/components/eleguard/Footer'
import { loginUser } from '@/services/api'
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import '../register/register.css'

export default function LoginPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, role, login } = useAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // If already authenticated, redirect to the correct dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard')
    }
  }, [isAuthenticated, isLoading, role, router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username || !form.password) {
      setError('Please enter username and password')
      return
    }

    setLoading(true)
    try {
      const res = await loginUser({ username: form.username, password: form.password })
      const data = res?.data

      // Always check backend error flag first
      if (data?.error === true) {
        throw new Error(data.message || 'Authentication failed')
      }

      const access_token = data?.access_token
      if (!access_token) throw new Error('No token returned from backend')

      // Extract role from backend response; default to USER
      const userRole = data?.role === 'ADMIN' ? 'ADMIN' : 'USER'

      const userPayload = {
        id:    data.id || data.userId,
        name:  data.name || data.username || form.username,
        role:  userRole,
        token: access_token,
      }

      // Persist token + role (localStorage + cookies for middleware)
      login(access_token, userPayload)

      // Role-based redirect
      router.push(userRole === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Show nothing while hydrating to avoid flicker
  if (isLoading) return null

  return (
    <>
      <Navbar />
      <main className="register-page">
        <div className="register-container">
          <div className="register-visual">
            <div className="visual-content">
              <h2>Welcome Back</h2>
              <p>Sign in to manage your farm and protect it from elephant intrusions.</p>
              <div className="visual-stats">
                <div className="visual-stat">
                  <span className="stat-number">24/7</span>
                  <span className="stat-label">Real-time Alerts</span>
                </div>
                <div className="visual-stat">
                  <span className="stat-number">99%</span>
                  <span className="stat-label">Detection Accuracy</span>
                </div>
                <div className="visual-stat">
                  <span className="stat-number">&lt;2sec</span>
                  <span className="stat-label">Response Time</span>
                </div>
              </div>
              <div className="visual-testimonial">
                <p>&quot;EleGuard LK saved my farm last month. The instant notification gave me time to protect my family and livestock.&quot;</p>
                <span>- Janaka T., Matara Farmer</span>
              </div>
            </div>
          </div>

          <div className="register-card">
            <div className="register-header">
              <div className="register-logo">
                <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 4L4 12V28L20 36L36 28V12L20 4Z" fill="#2E7D32" />
                  <path d="M20 8C14 8 10 12 10 18C10 20 10.5 21.5 11.5 23C12 24 12 25 12 26V28H16V26C16 24.5 15.5 23 14.5 21.5C14 21 13.5 20 13.5 18C13.5 14 16 11 20 11C24 11 26.5 14 26.5 18C26.5 20 26 21 25.5 21.5C24.5 23 24 24.5 24 26V28H28V26C28 25 28 24 28.5 23C29.5 21.5 30 20 30 18C30 12 26 8 20 8Z" fill="white" />
                  <circle cx="16" cy="16" r="2" fill="white" />
                  <circle cx="24" cy="16" r="2" fill="white" />
                </svg>
              </div>
              <h1>Sign In</h1>
              <p>Access your EleGuard LK dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              <div className="form-group">
                <label htmlFor="login-username">Username</label>
                <input
                  type="text"
                  id="login-username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Enter your username"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <input
                  type="password"
                  id="login-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  disabled={loading}
                  required
                />
              </div>

              {error && (
                <div className="mt-2 text-sm" style={{ color: '#EF5350' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                id="login-submit-btn"
                className="btn btn-primary register-btn"
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>

              <div className="register-footer">
                <p>
                  Don&apos;t have an account? <Link href="/register">Create one</Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
