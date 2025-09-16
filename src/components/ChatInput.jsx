import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Paperclip, Mic, Hash } from 'lucide-react'
import TagSelector from './TagSelector'

const ChatInput = ({ onSendMessage, isLoading, disabled }) => {
  const [message, setMessage] = useState('')
  const [showTagSelector, setShowTagSelector] = useState(false)
  const [selectedTag, setSelectedTag] = useState(null)
  const textareaRef = useRef(null)
  const containerRef = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (message.trim() && !isLoading && !disabled) {
      onSendMessage(message.trim())
      setMessage('')
      setSelectedTag(null)
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleTagSelect = (tag) => {
    if (tag.id === 'normal') {
      setSelectedTag(null)
      setMessage(message.replace(/#\w+/g, '').trim())
    } else {
      setSelectedTag(tag)
      // Remove existing tags and add new one
      const cleanMessage = message.replace(/#\w+/g, '').trim()
      setMessage(cleanMessage ? `${cleanMessage} ${tag.name}` : tag.name)
    }
    setShowTagSelector(false)
  }

  const toggleTagSelector = () => {
    setShowTagSelector(!showTagSelector)
  }

  // Close tag selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowTagSelector(false)
      }
    }

    if (showTagSelector) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [showTagSelector])

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [message])

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 relative"
    >
      {/* Tag Selector */}
      <TagSelector
        isVisible={showTagSelector}
        onTagSelect={handleTagSelect}
        onClose={() => setShowTagSelector(false)}
      />

      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        {/* Tag Selector Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTagSelector}
          className={`flex-shrink-0 p-3 rounded-xl transition-all duration-200 ${
            selectedTag 
              ? 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
          disabled={disabled}
          title="Select response type"
        >
          <Hash size={20} />
        </motion.button>

        {/* Attachment Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-shrink-0 p-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all duration-200"
          disabled={disabled}
        >
          <Paperclip size={20} />
        </motion.button>

        {/* Message Input */}
        <div className="flex-1 relative">
          {/* Selected Tag Indicator */}
          {selectedTag && (
            <div className="absolute top-2 left-3 z-10">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                selectedTag.color
              } ${selectedTag.darkColor}`}>
                <span className="mr-1">{selectedTag.icon}</span>
                {selectedTag.name}
              </span>
            </div>
          )}
          
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={selectedTag ? `Type your message...` : "Type your message..."}
            disabled={disabled}
            className={`w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 max-h-32 min-h-[44px] ${
              selectedTag ? 'pt-8' : ''
            }`}
            rows={1}
          />
          
          {/* Voice Input Button */}
          <button
            type="button"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            disabled={disabled}
          >
            <Mic size={16} />
          </button>
        </div>

        {/* Send Button */}
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={!message.trim() || isLoading || disabled}
          className={`flex-shrink-0 p-3 rounded-2xl transition-all duration-200 ${
            message.trim() && !isLoading && !disabled
              ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg'
              : 'bg-gray-200 dark:bg-gray-600 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Send size={20} />
        </motion.button>
      </form>
    </motion.div>
  )
}

export default ChatInput
