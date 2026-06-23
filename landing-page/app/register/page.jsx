'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/eleguard/Navbar';
import Footer from '@/components/eleguard/Footer';
import { registerUser } from '@/services/api';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import './register.css';

export default function RegisterPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading, role, login } = useAuth();

    const [formData, setFormData] = useState({
        fullName:        '',
        email:           '',
        phone:           '',
        password:        '',
        confirmPassword: '',
        agreeTerms:      false,
    });
    const [error,   setError]   = useState('');
    const [loading, setLoading] = useState(false);

    // If already authenticated, redirect to the correct dashboard
    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace(role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard');
        }
    }, [isAuthenticated, isLoading, role, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match!');
            return;
        }

        setLoading(true);
        try {
            const res = await registerUser({
                fullName: formData.fullName,
                email:    formData.email,
                phone:    formData.phone,
                password: formData.password,
            });

            const data = res?.data;

            // Always check backend error flag first
            if (data?.error === true) {
                throw new Error(data.message || 'Registration failed');
            }

            const access_token = data?.access_token;
            if (!access_token) {
                throw new Error('No token returned from backend');
            }

            // Role from response; most registrations return USER
            const userRole = data?.role === 'ADMIN' ? 'ADMIN' : 'USER';

            const userPayload = {
                id:    data.id || data.userId,
                name:  data.name || data.fullName || formData.fullName,
                role:  userRole,
                token: access_token,
            };

            // Persist token + role (localStorage + cookies for middleware)
            login(access_token, userPayload);

            // Role-based redirect
            router.push(userRole === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard');
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Show nothing while hydrating to avoid flicker
    if (isLoading) return null;

    return (<>
      <Navbar />
      <main className="register-page">
        <div className="register-container">
          <div className="register-visual">
            <div className="visual-content">
              <h2>Join EleGuard LK</h2>
              <p>Start protecting your farm with advanced elephant detection technology.</p>
              <div className="visual-stats">
                <div className="visual-stat">
                  <span className="stat-number">850+</span>
                  <span className="stat-label">Farmers Protected</span>
                </div>
                <div className="visual-stat">
                  <span className="stat-number">15,600+</span>
                  <span className="stat-label">Alerts Sent</span>
                </div>
                <div className="visual-stat">
                  <span className="stat-number">12</span>
                  <span className="stat-label">Districts Covered</span>
                </div>
              </div>
              <div className="visual-testimonial">
                <p>&quot;EleGuard LK has transformed how we protect our crops. We finally have peace of mind.&quot;</p>
                <span>- Kamal P., Walapane Farmer</span>
              </div>
            </div>
          </div>

          <div className="register-card">
            <div className="register-header">
              <div className="register-logo">
                <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 4L4 12V28L20 36L36 28V12L20 4Z" fill="#2E7D32"/>
                  <path d="M20 8C14 8 10 12 10 18C10 20 10.5 21.5 11.5 23C12 24 12 25 12 26V28H16V26C16 24.5 15.5 23 14.5 21.5C14 21 13.5 20 13.5 18C13.5 14 16 11 20 11C24 11 26.5 14 26.5 18C26.5 20 26 21 25.5 21.5C24.5 23 24 24.5 24 26V28H28V26C28 25 28 24 28.5 23C29.5 21.5 30 20 30 18C30 12 26 8 20 8Z" fill="white"/>
                  <circle cx="16" cy="16" r="2" fill="white"/>
                  <circle cx="24" cy="16" r="2" fill="white"/>
                </svg>
              </div>
              <h1>Create Account</h1>
              <p>Join EleGuard LK and start protecting your farm</p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              <div className="form-group">
                <label htmlFor="reg-fullName">Full Name</label>
                <input
                  type="text"
                  id="reg-fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">Email Address</label>
                <input
                  type="email"
                  id="reg-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone">Phone Number</label>
                <input
                  type="tel"
                  id="reg-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter your phone number"
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    type="password"
                    id="reg-password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Create password"
                    disabled={loading}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reg-confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="reg-confirmPassword"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Confirm password"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <label className="checkbox-label terms-checkbox">
                <input
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  disabled={loading}
                  required
                />
                <span className="checkmark"></span>
                I agree to the <Link href="#">Terms of Service</Link> and <Link href="#">Privacy Policy</Link>
              </label>

              {error && (
                <div className="mt-2 text-sm" style={{ color: '#EF5350' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                id="register-submit-btn"
                className="btn btn-primary register-btn"
                disabled={loading}
              >
                {loading ? 'Creating Account…' : 'Create Account'}
                {!loading && (
                  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
                  </svg>
                )}
              </button>
            </form>

            <div className="register-footer">
              <p>Already have an account? <Link href="/login">Sign In</Link></p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>);
}
