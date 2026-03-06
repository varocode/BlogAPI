import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900">The Blog</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/admin" className="text-sm text-gray-600 hover:text-gray-900">Dashboard</Link>
              <button onClick={() => { logout(); navigate('/') }}
                className="text-sm text-gray-500 hover:text-gray-800">Salir</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">Iniciar sesión</Link>
              <Link to="/register" className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-full transition-colors">Escribir</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
