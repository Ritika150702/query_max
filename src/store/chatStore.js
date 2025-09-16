import { create } from 'zustand'

const useChatStore = create((set, get) => ({
  messages: [],
  isLoading: false,
  error: null,
  isTyping: false,

  // Add a new message
  addMessage: (message) => {
    set((state) => {
      // Prevent duplicate messages by checking if the same message already exists
      const messageExists = state.messages.some(
        existingMessage => 
          existingMessage.content === message.content && 
          existingMessage.role === message.role &&
          Math.abs(new Date(existingMessage.timestamp) - new Date()) < 1000 // Within 1 second
      )
      
      if (messageExists) {
        return state // Don't add duplicate message
      }
      
      return {
        messages: [...state.messages, {
          id: Date.now() + Math.random(),
          ...message,
          timestamp: new Date().toISOString()
        }]
      }
    })
  },

  // Set loading state
  setLoading: (loading) => {
    set({ isLoading: loading })
  },

  // Set typing indicator
  setTyping: (typing) => {
    set({ isTyping: typing })
  },

  // Set error
  setError: (error) => {
    set({ error })
  },

  // Clear error
  clearError: () => {
    set({ error: null })
  },

  // Clear all messages
  clearMessages: () => {
    set({ messages: [] })
  },

  // Get conversation history for API
  getConversationHistory: () => {
    const { messages } = get()
    return messages
      .filter(msg => msg.role !== 'system')
      .map(msg => ({
        role: msg.role,
        content: msg.content
      }))
      .slice(-10) // Keep last 10 messages for context
  },

  // Update last message (for streaming)
  updateLastMessage: (content) => {
    set((state) => {
      const messages = [...state.messages]
      if (messages.length > 0) {
        const lastMessage = messages[messages.length - 1]
        if (lastMessage.role === 'assistant') {
          lastMessage.content = content
        }
      }
      return { messages }
    })
  }
}))

export default useChatStore
