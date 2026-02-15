'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Trash2, ExternalLink, Bookmark as BookmarkIcon, Plus } from 'lucide-react'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface Bookmark {
  id: string
  url: string
  title: string
  created_at: string
}

interface BookmarkListProps {
  userId: string
  searchQuery: string
  onAddClick: () => void
}

export default function BookmarkList({ userId, searchQuery, onAddClick }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const channelRef = useRef<RealtimeChannel | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const subscribedRef = useRef(false)

  useEffect(() => {
    const fetchBookmarks = async () => {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching bookmarks:', error)
      } else {
        console.log('Successfully fetched bookmarks:', data?.length || 0)
        setBookmarks(data || [])
      }
      setLoading(false)
    }

    fetchBookmarks()

    const subscribe = () => {
      channelRef.current = supabase
        .channel('schema-db-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'bookmarks',
          },
          (payload: any) => {
            console.log('Realtime event received!', payload)
            
            if (payload.eventType === 'INSERT') {
              const newBookmark = payload.new as Bookmark
              setBookmarks((prev) => {
                const exists = prev.find(b => b.id === newBookmark.id)
                if (exists) return prev
                return [newBookmark, ...prev]
              })
            } else if (payload.eventType === 'DELETE') {
              setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
            } else if (payload.eventType === 'UPDATE') {
              const updatedBookmark = payload.new as Bookmark
              setBookmarks((prev) => 
                prev.map(b => b.id === updatedBookmark.id ? updatedBookmark : b)
              )
            }
          }
        )
        .subscribe((status: 'SUBSCRIBED' | 'TIMED_OUT' | 'CLOSED' | 'CHANNEL_ERROR') => {
          console.log('Supabase Realtime Status:', status)
          if (status === 'SUBSCRIBED') {
            subscribedRef.current = true
          }
          if (status === 'TIMED_OUT' || status === 'CLOSED') {
            timeoutRef.current = setTimeout(subscribe, 2000)
          }
        })
    }

    subscribe()

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      const ch = channelRef.current
      channelRef.current = null
      if (ch) {
        if (subscribedRef.current) {
          void supabase.removeChannel(ch)
        } else {
          try {
            void ch.unsubscribe()
          } catch {}
        }
      }
    }
  }, [supabase, userId])

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('bookmarks').delete().eq('id', id)
    if (error) {
      console.error('Error deleting bookmark:', error)
    }
  }

  const filteredBookmarks = bookmarks.filter((b) =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.url.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
          <BookmarkIcon className="w-8 h-8 text-gray-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No bookmarks found</h3>
        <p className="text-gray-500 mb-8 max-w-xs">
          Start building your collection by adding your first bookmark.
        </p>
        <button
          onClick={onAddClick}
          className="flex items-center gap-2 px-6 py-3 bg-[#111] hover:bg-black text-white font-semibold rounded-xl transition-colors"
        >
          <Plus size={18} />
          Add Bookmark
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredBookmarks.map((bookmark) => (
        <div key={bookmark.id} className="group p-4 bg-white border border-gray-100 rounded-2xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-gray-200 transition-all duration-200">
          <div className="flex justify-between items-start mb-2">
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-gray-100 transition-colors">
              <BookmarkIcon className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all"
              >
                <ExternalLink size={16} />
              </a>
              <button
                onClick={() => handleDelete(bookmark.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          <h3 className="font-bold text-gray-900 truncate mb-1">{bookmark.title}</h3>
          <p className="text-xs text-gray-400 truncate">{new URL(bookmark.url).hostname}</p>
        </div>
      ))}
    </div>
  )
}
