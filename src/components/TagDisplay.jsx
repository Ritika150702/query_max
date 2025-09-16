import React from 'react'
import { motion } from 'framer-motion'

const TagDisplay = () => {
  const tags = [
    {
      name: '#sql',
      description: 'SQL Queries',
      icon: '🗄️',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      example: 'Write me a query to find top customers #sql'
    },
    {
      name: '#chart',
      description: 'Data Visualization',
      icon: '📊',
      color: 'bg-purple-100 text-purple-800 border-purple-200',
      example: 'What chart should I use for sales data #chart'
    },
    {
      name: '#analysis',
      description: 'Data Analysis',
      icon: '🔍',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      example: 'Analyze this sales data #analysis'
    },
    {
      name: '#explain',
      description: 'Detailed Explanations',
      icon: '📚',
      color: 'bg-green-100 text-green-800 border-green-200',
      example: 'Explain how machine learning works #explain'
    }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
    >
      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center">
        <span className="mr-2">🏷️</span>
        Available Tags
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tags.map((tag, index) => (
          <motion.div
            key={tag.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-3 rounded-lg border ${tag.color} dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600`}
          >
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-lg">{tag.icon}</span>
              <span className="font-semibold text-sm">{tag.name}</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
              {tag.description}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 italic">
              "{tag.example}"
            </p>
          </motion.div>
        ))}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
        💡 <strong>Tip:</strong> Add a tag to your message to get specialized responses. No tag = normal chat mode.
      </p>
    </motion.div>
  )
}

export default TagDisplay





