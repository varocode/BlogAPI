import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../api/axios'

export default function PostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    title: '', excerpt: '', content: '', coverImage: '',
    status: 'draft', categoryId: '', tags: '',
  })
  const [categories, setCategories] = useState([])
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newCategory, setNewCategory] = useState('')

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data))
    if (isEdit) {
      api.get(`/posts/admin/mine?pageSize=100`).then(res => {
        const post = res.data.items.find(p => p.id === parseInt(id))
        if (post) {
          setForm({
            title: post.title, excerpt: post.excerpt, content: '',
            coverImage: post.coverImage, status: post.status,
            categoryId: post.categoryName ? '' : '',
            tags: post.tags.join(', '),
          })
          api.get(`/posts/${post.slug}`).then(r => {
            setForm(prev => ({ ...prev, content: r.data.content, categoryId: r.data.categorySlug ? categories.find(c => c.slug === r.data.categorySlug)?.id || '' : '' }))
          })
        }
      })
    }
  }, [id])

  const handleSubmit = async (status) => {
    setSaving(true)
    const payload = {
      title: form.title, excerpt: form.excerpt, content: form.content,
      coverImage: form.coverImage, status,
      categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    }
    try {
      if (isEdit) {
        await api.put(`/posts/${id}`, payload)
      } else {
        await api.post('/posts', payload)
      }
      navigate('/admin')
    } finally {
      setSaving(false)
    }
  }

  const createCategory = async e => {
    e.preventDefault()
    if (!newCategory.trim()) return
    const res = await api.post('/categories', { name: newCategory, description: '' })
    setCategories(prev => [...prev, res.data])
    setForm(prev => ({ ...prev, categoryId: res.data.id }))
    setNewCategory('')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link to="/admin" className="text-gray-400 hover:text-gray-700 text-sm">← Volver</Link>
          <span className="font-semibold text-gray-900">{isEdit ? 'Editar artículo' : 'Nuevo artículo'}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setPreview(!preview)}
            className="text-sm text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-1.5 rounded-lg">
            {preview ? 'Editar' : 'Preview'}
          </button>
          <button onClick={() => handleSubmit('draft')} disabled={saving || !form.title}
            className="text-sm border border-gray-300 text-gray-600 hover:bg-gray-50 px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors">
            Guardar borrador
          </button>
          <button onClick={() => handleSubmit('published')} disabled={saving || !form.title || !form.content}
            className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors font-medium">
            {saving ? 'Guardando...' : 'Publicar'}
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10 flex gap-8">
        {/* Editor */}
        <div className="flex-1 min-w-0">
          {preview ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{form.title || 'Sin título'}</h1>
              <p className="text-xl text-gray-500 mb-8">{form.excerpt}</p>
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">{form.content}</div>
            </div>
          ) : (
            <div className="space-y-4">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full text-4xl font-bold text-gray-900 bg-transparent border-none outline-none placeholder-gray-300 resize-none"
                placeholder="Título del artículo" />
              <input value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })}
                className="w-full text-xl text-gray-500 bg-transparent border-none outline-none placeholder-gray-300"
                placeholder="Descripción breve (excerpt)..." />
              <div className="border-t border-gray-100 pt-4">
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={25}
                  className="w-full text-gray-700 bg-transparent border-none outline-none resize-none leading-relaxed text-base placeholder-gray-300"
                  placeholder="Escribe tu artículo aquí..." />
              </div>
            </div>
          )}
        </div>

        {/* Sidebar settings */}
        <aside className="w-64 flex-shrink-0 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
            <h3 className="font-semibold text-gray-800 text-sm">Configuración</h3>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Imagen de portada (URL)</label>
              <input value={form.coverImage} onChange={e => setForm({ ...form, coverImage: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="https://..." />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Categoría</label>
              <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                <option value="">Sin categoría</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <form onSubmit={createCategory} className="flex gap-1 mt-2">
                <input value={newCategory} onChange={e => setNewCategory(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  placeholder="Nueva categoría..." />
                <button type="submit" className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1.5 rounded-lg text-xs transition-colors">+</button>
              </form>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tags (separados por comas)</label>
              <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="react, dotnet, tutorial" />
            </div>
          </div>

          {form.coverImage && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <img src={form.coverImage} alt="cover" className="w-full h-36 object-cover" onError={e => e.target.style.display='none'} />
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
