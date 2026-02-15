'use client'

import { useState } from 'react'
import Image from 'next/image'
import BookmarkList from '@/components/BookmarkList'
import AddBookmarkForm from '@/components/AddBookmarkForm'
import SignOutButton from '@/components/SignOutButton'
import { Search, Plus, Bookmark, Clock } from 'lucide-react'

export default function DashboardClient({ user }: { user: any }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex min-h-screen bg-[#fafafa]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-100 bg-white flex flex-col fixed h-full z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">SB</span>
          </div>
          <span className="font-bold text-gray-900">Smart Bookmarks</span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-gray-900 bg-gray-50 rounded-xl transition-colors">
            <Bookmark size={18} />
            All Bookmarks
          </button>
        </nav>

        <div className="p-4 border-t border-gray-50 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
              {user.user_metadata?.avatar_url ? (
                <Image
                  src={user.user_metadata.avatar_url}
                  alt="Avatar"
                  width={32}
                  height={32}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-100" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {user.user_metadata?.full_name || 'User'}
              </p>
              <p className="text-xs text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header / Search Bar */}
        <div className="flex justify-between items-center mb-12">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search bookmarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-200 transition-all text-sm text-gray-900"
            />
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#111] hover:bg-black text-white font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Plus size={18} />
            Add Bookmark
          </button>
        </div>

        {/* Content Section */}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 text-gray-900 font-bold text-lg">
              <Clock size={20} className="text-gray-400" />
              Recently Added
            </div>
          </div>

          <BookmarkList 
            userId={user.id} 
            searchQuery={searchQuery} 
            onAddClick={() => setIsAddModalOpen(true)} 
          />
        </div>
      </main>

      {/* Add Bookmark Modal */}
      <AddBookmarkForm
        userId={user.id}
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  )
}
