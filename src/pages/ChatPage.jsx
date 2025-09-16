import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Moon, Sun, Settings, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import useChatStore from '../store/chatStore'
import { sendMessage, testBackendConnection } from '../services/api'
import MessageBubble from '../components/MessageBubble'
import TypingIndicator from '../components/TypingIndicator'
import ChatInput from '../components/ChatInput'
import TagDisplay from '../components/TagDisplay'

const ChatPage = () => {
  const {
    messages,
    isLoading,
    isTyping,
    error,
    addMessage,
    setLoading,
    setTyping,
    setError,
    clearError,
    clearMessages,
    getConversationHistory
  } = useChatStore()

  const [darkMode, setDarkMode] = useState(false)
  const [isRequestInProgress, setIsRequestInProgress] = useState(false)
  const [backendStatus, setBackendStatus] = useState('unknown')
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Toggle dark mode
  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  // Check backend connection status
  const checkBackendStatus = async () => {
    try {
      setBackendStatus('checking')
      const result = await testBackendConnection()
      setBackendStatus(result.success ? 'connected' : 'disconnected')
    } catch (error) {
      setBackendStatus('disconnected')
    }
  }

  // Check backend status on component mount
  useEffect(() => {
    checkBackendStatus()
  }, [])

  // Handle sending a message
  const handleSendMessage = async (messageText) => {
    if (!messageText.trim() || isRequestInProgress) return

    // Prevent multiple simultaneous requests
    setIsRequestInProgress(true)

    // Add user message
    addMessage({
      role: 'user',
      content: messageText
    })

    setLoading(true)
    setTyping(true)
    clearError()

    try {
      const conversationHistory = getConversationHistory()
      const response = await sendMessage(messageText, conversationHistory)

      if (response.success) {
        // Add AI response
        addMessage({
          role: 'assistant',
          content: response.message
        })
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setError(error.message)
      toast.error(error.message)
    } finally {
      setLoading(false)
      setTyping(false)
      setIsRequestInProgress(false)
    }
  }

  // Clear chat history
  const handleClearChat = () => {
    clearMessages()
    toast.success('Chat cleared')
  }

  // Welcome message - only add once when component mounts
  useEffect(() => {
    if (messages.length === 0) {
      addMessage({
        role: 'assistant',
        content: "Hello! I'm Query Max AI, your specialized data analysis and visualization assistant by Optin Solutions. I can help you with:\n\n🔍 **SQL Queries** - Use #sql tag for database queries\n📊 **Data Visualization** - Use #chart tag for chart recommendations\n📈 **Data Analysis** - Use #analysis tag for insights\n📚 **Explanations** - Use #explain tag for detailed explanations\n\nOr just chat normally without any tags! What can I help you with today?"
      })
    }
  }, [addMessage, messages.length])

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'dark bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3"
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center">
              <MessageCircle className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Query Max
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                by Optin Solutions
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Backend Status Indicator */}
            <div className="flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium">
              <div className={`w-2 h-2 rounded-full ${
                backendStatus === 'connected' ? 'bg-green-500' :
                backendStatus === 'disconnected' ? 'bg-red-500' :
                backendStatus === 'checking' ? 'bg-yellow-500 animate-pulse' :
                'bg-gray-400'
              }`}></div>
              <span className={`${
                backendStatus === 'connected' ? 'text-green-700 dark:text-green-400' :
                backendStatus === 'disconnected' ? 'text-red-700 dark:text-red-400' :
                backendStatus === 'checking' ? 'text-yellow-700 dark:text-yellow-400' :
                'text-gray-500 dark:text-gray-400'
              }`}>
                {backendStatus === 'connected' ? 'Backend Connected' :
                 backendStatus === 'disconnected' ? 'Backend Disconnected' :
                 backendStatus === 'checking' ? 'Checking...' :
                 'Unknown'}
              </span>
              {backendStatus === 'disconnected' && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={checkBackendStatus}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  title="Retry connection"
                >
                  ↻
                </motion.button>
              )}
            </div>

            {/* Clear Chat Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClearChat}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title="Clear chat"
            >
              <Trash2 size={20} />
            </motion.button>

            {/* Settings Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </motion.button>

            {/* Dark Mode Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleDarkMode}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Chat Container */}
      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* Messages Area */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto px-4 py-6 chat-messages"
        >
          <div className="max-w-4xl mx-auto w-full">
            {/* Show tag display when no messages */}
            {messages.length === 0 && (
              <TagDisplay />
            )}

            {/* Quick Tag Buttons - Show when there are messages */}
            {messages.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2 justify-center">
                {['#sql', '#chart', '#analysis', '#explain'].map((tag) => (
                  <motion.button
                    key={tag}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full border border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => {
                      // Focus on input and add tag
                      const input = document.querySelector('textarea')
                      if (input) {
                        input.focus()
                        input.value = `${input.value} ${tag}`.trim()
                        input.dispatchEvent(new Event('input', { bubbles: true }))
                      }
                    }}
                  >
                    {tag}
                  </motion.button>
                ))}
              </div>
            )}
            
            <AnimatePresence>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isUser={message.role === 'user'}
                />
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && <TypingIndicator />}
            </AnimatePresence>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4"
              >
                <p className="text-red-600 dark:text-red-400 text-sm">
                  {error}
                </p>
                <button
                  onClick={clearError}
                  className="text-red-500 hover:text-red-700 dark:hover:text-red-300 text-sm underline mt-1"
                >
                  Dismiss
                </button>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading || isRequestInProgress}
          disabled={isLoading || isTyping || isRequestInProgress}
        />
      </div>
    </div>
  )
}

export default ChatPage
