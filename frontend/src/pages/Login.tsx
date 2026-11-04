import './Login.css'

function Login() {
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
          <form>
            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
              />
            </div>

            {/* Forgot password */}
            <div className="forgot-password">
              <a href="#">Forgot password?</a>
            </div>

            {/* Sign in button */}
            <button type="submit" className="sign-in-button">
              Sign in
            </button>

            {/* Microsoft sign in */}
            <button type="button" className="microsoft-button">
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