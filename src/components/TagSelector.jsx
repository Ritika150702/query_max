import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Hash } from 'lucide-react'

const TagSelector = ({ onTagSelect, isVisible, onClose }) => {
  const [selectedTag, setSelectedTag] = useState(null)

  const tags = [
    {
      id: 'sql',
      name: '#sql',
      description: 'SQL Queries',
      icon: '🗄️',
      color: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200',
      darkColor: 'dark:bg-blue-900/20 dark:text-blue-200 dark:border-blue-700 dark:hover:bg-blue-900/30'
    },
    {
      id: 'chart',
      name: '#chart',
      description: 'Data Visualization',
      icon: '📊',
      color: 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200',
      darkColor: 'dark:bg-purple-900/20 dark:text-purple-200 dark:border-purple-700 dark:hover:bg-purple-900/30'
    },
    {
      id: 'analysis',
      name: '#analysis',
      description: 'Data Analysis',
      icon: '🔍',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200',
      darkColor: 'dark:bg-indigo-900/20 dark:text-indigo-200 dark:border-indigo-700 dark:hover:bg-indigo-900/30'
    },
    {
      id: 'explain',
      name: '#explain',
      description: 'Detailed Explanations',
      icon: '📚',
      color: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200',
      darkColor: 'dark:bg-green-900/20 dark:text-green-200 dark:border-green-700 dark:hover:bg-green-900/30'
    },
    {
      id: 'normal',
      name: 'Normal Chat',
      description: 'Regular conversation',
      icon: '💬',
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      darkColor: 'dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700'
    }
  ]

  const handleTagClick = (tag) => {
    setSelectedTag(tag)
    onTagSelect(tag)
    onClose()
  }

  if (!isVisible) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="absolute bottom-full left-0 right-0 mb-3 p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl z-50 backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Hash className="text-white" size={16} />
          </div>
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            Select Response Type
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
        >
          <X size={16} />
        </button>
      </div>

      {/* Tag Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tags.map((tag) => (
          <motion.button
            key={tag.id}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTagClick(tag)}
            className={`p-4 rounded-xl border text-left transition-all duration-200 ${tag.color} ${tag.darkColor} ${
              selectedTag?.id === tag.id ? 'ring-2 ring-indigo-500 ring-offset-2 shadow-lg' : 'shadow-sm hover:shadow-md'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                <span className="text-lg">{tag.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate text-slate-800 dark:text-slate-200">
                  {tag.name}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 truncate mt-1">
                  {tag.description}
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
          <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
          <span>Click a tag to automatically add it to your message</span>
        </div>
      </div>
    </motion.div>
  )
}

export default TagSelector
