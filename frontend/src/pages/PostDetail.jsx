import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'

function CommentItem({ comment, postId, onDelete, depth = 0 }) {
  const { user } = useAuth()
  const [showReply, setShowReply] = useState(false)
  const [reply, setReply] = useState('')

  const submitReply = async e => {
    e.preventDefault()
    await api.post('/comments', { content: reply, postId, parentId: comment.id })
    setReply(''); setShowReply(false)
    window.location.reload()
  }

  return (
    <div className={`${depth > 0 ? 'ml-10 border-l-2 border-gray-100 pl-4' : ''}`}>
      <div className="flex items-start gap-3 py-4">
        <div className="w-8 h-8 rounded-full bg-indigo-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {comment.authorUsername[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-800 text-sm">{comment.authorUsername}</span>
            <span className="text-gray-400 text-xs">{new Date(comment.createdAt).toLocaleDateString('es')}</span>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
          <div className="flex gap-3 mt-2">
            {user && depth === 0 && (
              <button onClick={() => setShowReply(!showReply)} className="text-xs text-gray-400 hover:text-indigo-600">Responder</button>
            )}
            {user?.id === comment.authorId && (
              <button onClick={() => onDelete(comment.id)} className="text-xs text-gray-400 hover:text-red-500">Eliminar</button>
            )}
          </div>
          {showReply && (
            <form onSubmit={submitReply} className="mt-3 flex gap-2">
              <input required value={reply} onChange={e => setReply(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Escribe una respuesta..." />
              <button type="submit" className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium">Enviar</button>
            </form>
          )}
        </div>
      </div>
      {comment.replies?.map(r => <CommentItem key={r.id} comment={r} postId={postId} onDelete={onDelete} depth={depth + 1} />)}
    </div>
  )
}

export default function PostDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [post, setPost] = useState(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/posts/${slug}`).then(res => setPost(res.data)).finally(() => setLoading(false))
  }, [slug])

  const submitComment = async e => {
    e.preventDefault()
    await api.post('/comments', { content: comment, postId: post.id, parentId: null })
    setComment('')
    const res = await api.get(`/posts/${slug}`)
    setPost(res.data)
  }

  const deleteComment = async id => {
    await api.delete(`/comments/${id}`)
    const res = await api.get(`/posts/${slug}`)
    setPost(res.data)
  }

  if (loading) return <div className="min-h-screen bg-white"><Navbar /><p className="text-center text-gray-400 mt-20">Cargando...</p></div>
  if (!post) return <div className="min-h-screen bg-white"><Navbar /><p className="text-center text-gray-400 mt-20">Post no encontrado</p></div>

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <article className="max-w-3xl mx-auto px-6 py-12">
        {post.categoryName && (
          <Link to={`/?category=${post.categorySlug}`}
            className="text-sm text-indigo-600 font-medium hover:text-indigo-800 mb-4 inline-block">
            {post.categoryName}
          </Link>
        )}
        <h1 className="text-4xl font-bold text-gray-900 leading-tight mb-4">{post.title}</h1>
        <p className="text-xl text-gray-500 mb-6 leading-relaxed">{post.excerpt}</p>

        <div className="flex items-center gap-4 border-y border-gray-100 py-4 mb-8">
          <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
            {post.authorUsername[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">{post.authorUsername}</p>
            <p className="text-gray-400 text-xs">
              {new Date(post.publishedAt || post.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}
              {' · '}{post.readMinutes} min de lectura
            </p>
          </div>
          <div className="ml-auto flex gap-2 flex-wrap">
            {post.tags.map(tag => <span key={tag} className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">#{tag}</span>)}
          </div>
        </div>

        {post.coverImage && (
          <img src={post.coverImage} alt={post.title} className="w-full rounded-2xl mb-8 object-cover max-h-96" />
        )}

        <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap text-base">
          {post.content}
        </div>

        {/* Comments */}
        <div className="mt-16 border-t border-gray-100 pt-10">
          <h3 className="text-xl font-bold text-gray-900 mb-6">{post.comments.length} comentarios</h3>

          {user ? (
            <form onSubmit={submitComment} className="mb-8">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {user.username[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <textarea required rows={3} value={comment} onChange={e => setComment(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                    placeholder="Escribe un comentario..." />
                  <button type="submit" className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    Comentar
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <p className="text-sm text-gray-500 mb-8">
              <Link to="/login" className="text-indigo-600 hover:text-indigo-700">Inicia sesión</Link> para comentar.
            </p>
          )}

          {post.comments.map(c => <CommentItem key={c.id} comment={c} postId={post.id} onDelete={deleteComment} />)}
        </div>
      </article>
    </div>
  )
}
