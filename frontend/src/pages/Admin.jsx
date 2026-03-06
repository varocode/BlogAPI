import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function PostRow({ post, onDelete }) {
  const statusColor = post.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 pr-4">
        <p className="font-medium text-gray-900 text-sm line-clamp-1">{post.title}</p>
        <p className="text-gray-400 text-xs mt-0.5">{new Date(post.createdAt).toLocaleDateString('es')}</p>
      </td>
      <td className="py-4 pr-4 hidden md:table-cell">
        <span className="text-gray-500 text-sm">{post.categoryName || '—'}</span>
      </td>
      <td className="py-4 pr-4">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColor}`}>
          {post.status === 'published' ? 'Publicado' : 'Borrador'}
        </span>
      </td>
      <td className="py-4 text-sm text-gray-500 hidden sm:table-cell">{post.commentCount}</td>
      <td className="py-4">
        <div className="flex gap-3">
          {post.status === 'published' && (
            <Link to={`/post/${post.slug}`} target="_blank" className="text-xs text-gray-400 hover:text-indigo-600">Ver</Link>
          )}
          <Link to={`/admin/edit/${post.id}`} className="text-xs text-indigo-600 hover:text-indigo-800">Editar</Link>
          <button onClick={() => onDelete(post.id)} className="text-xs text-red-400 hover:text-red-600">Eliminar</button>
        </div>
      </td>
    </tr>
  )
}

export default function Admin() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)

  const load = () => api.get(`/posts/admin/mine?page=${page}&pageSize=10`).then(res => setData(res.data))

  useEffect(() => { load() }, [page])

  const handleDelete = async id => {
    if (!confirm('¿Eliminar este post?')) return
    await api.delete(`/posts/${id}`)
    load()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-lg font-bold text-gray-900">The Blog</Link>
          <span className="text-gray-300">|</span>
          <span className="text-sm text-gray-500">Panel de autor</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Hola, <strong>{user.username}</strong></span>
          <button onClick={() => { logout(); navigate('/') }} className="text-sm text-gray-400 hover:text-gray-600">Salir</button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mis artículos</h1>
            <p className="text-gray-400 text-sm mt-1">{data?.totalCount ?? 0} artículos en total</p>
          </div>
          <Link to="/admin/new" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors">
            + Nuevo artículo
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Título</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Categoría</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Comentarios</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 px-4">
              {data?.items.map(post => (
                <PostRow key={post.id} post={post} onDelete={handleDelete} />
              ))}
            </tbody>
          </table>
          {data?.items.length === 0 && (
            <p className="text-center text-gray-400 py-16">No tienes artículos aún. ¡Escribe el primero!</p>
          )}
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm ${p === page ? 'bg-indigo-600 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
