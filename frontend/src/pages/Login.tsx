import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import './Login.css'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.message || 'Login failed. Please try again.')
        return
      }

      // Store the JWT tokens
      sessionStorage.setItem('accessToken', result.data.tokens.access)
      sessionStorage.setItem('refreshToken', result.data.tokens.refresh)

      // Update the shared authentication state
      login(result.data.user)

      console.log('Login successful:', result.data.user)

      // Navigate based on the user's role
      const user = result.data.user

      if (user.role === 'REGISTRAR') {
        navigate('/registrar/academic-structure', { replace: true })
      } else if (user.role === 'EXECUTIVE_DIRECTOR') {
        navigate('/executive-director/schedules', { replace: true })
      } else if (user.role === 'SHARED_FACULTY') {
        navigate('/shared-faculty/schedules', { replace: true })
      }

    } catch (error) {
      setError('Unable to connect to the server. Please try again.')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-container">

        {/* Branding */}
        <div className="login-brand">
          <img src="/logo.png" alt="RAMSCHED Logo" />
          <h1>RAMSCHED</h1>
        </div>

        {/* Login form */}
        <div className="login-form">
          <form onSubmit={handleLogin}>
            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
              
            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-input-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="forgot-password">
              <a href="#">Forgot password?</a>
            </div>

            {/* Error message */}
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {/* Sign in button */}
            <button
              type="submit"
              className="sign-in-button"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>

            {/* Microsoft sign in */}
            <button
              type="button"
              className="microsoft-button"
              disabled={isLoading}
            >
              <img src="/microsoft-logo.svg" alt="Microsoft" />
              <span>Sign in with Microsoft</span>
            </button>
          </form>
        </div>

      </div>
    </main>
  )
}

export default Login