import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import Navbar from '../components/Navbar'

function PostCard({ post }) {
  return (
    <article className="border-b border-gray-100 py-8 flex gap-6">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {post.authorUsername[0].toUpperCase()}
          </div>
          <span className="text-sm text-gray-600">{post.authorUsername}</span>
          {post.categoryName && (
            <Link to={`/?category=${post.categorySlug}`}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full transition-colors">
              {post.categoryName}
            </Link>
          )}
        </div>
        <Link to={`/post/${post.slug}`}>
          <h2 className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition-colors mb-2 line-clamp-2">{post.title}</h2>
          <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{post.excerpt}</p>
        </Link>
        <div className="flex items-center gap-3 mt-4 flex-wrap">
          {post.tags.slice(0, 3).map(tag => (
            <Link key={tag} to={`/?tag=${tag.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-xs text-indigo-600 hover:text-indigo-800">#{tag}</Link>
          ))}
          <span className="text-xs text-gray-400 ml-auto">{post.readMinutes} min de lectura</span>
          <span className="text-xs text-gray-400">
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          <span className="text-xs text-gray-400">{post.commentCount} comentarios</span>
        </div>
      </div>
      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="w-28 h-28 object-cover rounded-xl flex-shrink-0 hidden sm:block" />
      )}
    </article>
  )
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')

  const page = parseInt(searchParams.get('page') || '1')
  const category = searchParams.get('category') || ''
  const tag = searchParams.get('tag') || ''

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ page, pageSize: 9 })
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    if (tag) params.set('tag', tag)
    api.get(`/posts?${params}`).then(res => setData(res.data)).finally(() => setLoading(false))
  }, [page, category, tag, search])

  const handleSearch = e => {
    e.preventDefault()
    setSearchParams(prev => { const p = new URLSearchParams(prev); p.set('search', search); p.set('page', '1'); return p })
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10 flex gap-12">
        {/* Posts */}
        <div className="flex-1 min-w-0">
          <form onSubmit={handleSearch} className="flex gap-2 mb-8">
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar artículos..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              Buscar
            </button>
            {(search || category || tag) && (
              <button type="button" onClick={() => { setSearch(''); setSearchParams({}) }}
                className="text-sm text-gray-500 hover:text-gray-800 px-3">Limpiar</button>
            )}
          </form>

          {tag && <p className="text-sm text-gray-500 mb-4">Posts con tag: <span className="font-medium text-indigo-600">#{tag}</span></p>}
          {category && <p className="text-sm text-gray-500 mb-4">Categoría: <span className="font-medium text-indigo-600">{category}</span></p>}

          {loading ? (
            <p className="text-gray-400 text-center py-20">Cargando...</p>
          ) : data?.items.length === 0 ? (
            <p className="text-gray-400 text-center py-20">No se encontraron artículos</p>
          ) : (
            <>
              {data?.items.map(post => <PostCard key={post.id} post={post} />)}
              {data && data.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setSearchParams(prev => { const np = new URLSearchParams(prev); np.set('page', p); return np })}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-indigo-600 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 hidden lg:block">
          <div className="sticky top-24">
            <h3 className="font-semibold text-gray-900 mb-3">Categorías</h3>
            <div className="space-y-1">
              <button onClick={() => setSearchParams({})}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!category ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                Todos los posts {data && `(${data.totalCount})`}
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setSearchParams({ category: cat.slug })}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === cat.slug ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {cat.name} ({cat.postCount})
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
