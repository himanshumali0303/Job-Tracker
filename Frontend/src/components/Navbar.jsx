import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { username, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark">JT</span>
          <span className="brand-name">Job Tracker</span>
        </div>
        <div className="navbar-user">
          <span className="user-chip">
            <span className="user-avatar">
              {username ? username.charAt(0).toUpperCase() : '?'}
            </span>
            {username}
          </span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
