'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, X } from 'lucide-react'

interface AddBookmarkFormProps {
  userId: string
  isOpen: boolean
  onClose: () => void
}

export default function AddBookmarkForm({ userId, isOpen, onClose }: AddBookmarkFormProps) {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url || !title) return

    setIsSubmitting(true)
    const { error } = await supabase.from('bookmarks').insert([
      {
        url,
        title,
        user_id: userId,
      },
    ])

    if (error) {
      console.error('Error adding bookmark:', error)
      alert('Failed to add bookmark')
    } else {
      setUrl('')
      setTitle('')
      onClose()
    }
    setIsSubmitting(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-black-900">Add Bookmark</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-black-700 mb-1">
              Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My Favorite Article"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-900"
            />
          </div>
          <div>
            <label htmlFor="url" className="block text-sm font-semibold text-gray-700 mb-1">
              URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-900"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#111] hover:bg-black text-white font-semibold rounded-xl transition-colors disabled:bg-gray-400 mt-2"
          >
            <Plus size={18} />
            {isSubmitting ? 'Adding...' : 'Add Bookmark'}
          </button>
        </form>
      </div>
    </div>
  )
}