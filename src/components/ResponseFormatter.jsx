import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, ChevronDown, ChevronRight, Database, Play } from 'lucide-react'
import toast from 'react-hot-toast'
import { highlightCode } from '../utils/syntaxHighlighting'
import ChartRenderer from './ChartRenderer'
import { executeSqlQuery } from '../services/api'

// Import the cleanCodeContent function
const cleanCodeContent = (code) => {
  // Remove HTML tags and attributes that might be mixed in
  let cleaned = code
    .replace(/<[^>]*>/g, '') // Remove all HTML tags
    .replace(/&lt;/g, '<') // Decode HTML entities
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
  
  // Remove specific styling artifacts more aggressively
  cleaned = cleaned
    .replace(/400">"text-blue-400 font-semibold">/g, '')
    .replace(/400">"text-yellow-400 font-semibold">/g, '')
    .replace(/400">"text-green-400">/g, '')
    .replace(/400">"text-purple-400">/g, '')
    .replace(/400">"text-red-400 font-bold">/g, '')
    .replace(/400">"text-gray-500 italic">/g, '')
    .replace(/400">"text-gray-400">/g, '')
    .replace(/400">"text-white">/g, '')
    .replace(/400">"text-black">/g, '')
  
  // Remove any remaining styling patterns
  cleaned = cleaned
    .replace(/\d+">"[^>]*>/g, '') // Remove patterns like 400">"anything">
    .replace(/"text-[^"]*">/g, '') // Remove patterns like "text-blue-400">
    .replace(/"font-[^"]*">/g, '') // Remove patterns like "font-semibold">
    .replace(/"text-[^"]* font-[^"]*">/g, '') // Remove combined patterns
    .replace(/400">/g, '') // Remove standalone 400">
    .replace(/">/g, '') // Remove standalone ">
    .replace(/400">/g, '') // Remove any remaining 400">
  
  // Clean up extra spaces and trim
  cleaned = cleaned
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/\s*,\s*/g, ', ') // Fix comma spacing
    .replace(/\s*\(\s*/g, '(') // Fix parenthesis spacing
    .replace(/\s*\)\s*/g, ')') // Fix closing parenthesis spacing
    .replace(/\s*;\s*/g, ';') // Fix semicolon spacing
    .trim()
  
  return cleaned
}

const ResponseFormatter = ({ content }) => {
  const [copiedBlocks, setCopiedBlocks] = useState({})
  const [expandedSections, setExpandedSections] = useState({})
  const [sqlExecutionState, setSqlExecutionState] = useState({})
  const [sqlResults, setSqlResults] = useState({})

  // Execute SQL query function
  const executeSql = async (query, description, queryId) => {
    setSqlExecutionState(prev => ({ ...prev, [queryId]: 'executing' }))
    
    try {
      const result = await executeSqlQuery(query, description)
      
      if (result.success) {
        setSqlResults(prev => ({ ...prev, [queryId]: result.data }))
        toast.success('SQL query executed successfully!')
      } else {
        toast.error(`SQL execution failed: ${result.error}`)
        setSqlResults(prev => ({ ...prev, [queryId]: { error: result.error } }))
      }
    } catch (error) {
      console.error('SQL execution error:', error)
      toast.error('Failed to execute SQL query')
      setSqlResults(prev => ({ ...prev, [queryId]: { error: error.message } }))
    } finally {
      setSqlExecutionState(prev => ({ ...prev, [queryId]: 'completed' }))
    }
  }

  // Debug: Log the content being received
  console.log('ResponseFormatter received content:', content)
  console.log('Content type:', typeof content)
  console.log('Content length:', content?.length)

  // Check if content is JSON response
  const isJsonResponse = (text) => {
    try {
      console.log('Checking JSON response:', text)
      const parsed = JSON.parse(text)
      console.log('Parsed JSON:', parsed)
      // Check for different JSON response types
      return (parsed.sql && parsed.description) || 
             (parsed.chart_type && parsed.description) || 
             (parsed.analysis && parsed.insights) ||
             (parsed.explanation && parsed.summary)
    } catch (error) {
      console.log('JSON parse error:', error)
      return false
    }
  }

  // Determine response type
  const getResponseType = (jsonData) => {
    // Check for combined response first
    if (jsonData.response_type === 'combined') return 'combined'
    if (jsonData.sql && jsonData.description) return 'sql'
    if (jsonData.chart_type && jsonData.description) return 'chart'
    if (jsonData.analysis && jsonData.insights) return 'analysis'
    if (jsonData.explanation && jsonData.summary) return 'explain'
    return 'unknown'
  }

  // Parse JSON response
  const parseJsonResponse = (text) => {
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  }

  // Clean and sanitize content before parsing
  const cleanContent = (text) => {
    // Remove any HTML tags and styling artifacts that might be mixed in with code
    let cleaned = text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&lt;/g, '<') // Decode HTML entities
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
    
    // Remove specific styling artifacts more aggressively
    cleaned = cleaned
      .replace(/400">"text-blue-400 font-semibold">/g, '')
      .replace(/400">"text-yellow-400 font-semibold">/g, '')
      .replace(/400">"text-green-400">/g, '')
      .replace(/400">"text-purple-400">/g, '')
      .replace(/400">"text-red-400 font-bold">/g, '')
      .replace(/400">"text-gray-500 italic">/g, '')
      .replace(/400">"text-gray-400">/g, '')
      .replace(/400">"text-white">/g, '')
      .replace(/400">"text-black">/g, '')
    
    // Remove any remaining styling patterns
    cleaned = cleaned
      .replace(/\d+">"[^>]*>/g, '') // Remove patterns like 400">"anything">
      .replace(/"text-[^"]*">/g, '') // Remove patterns like "text-blue-400">
      .replace(/"font-[^"]*">/g, '') // Remove patterns like "font-semibold">
      .replace(/"text-[^"]* font-[^"]*">/g, '') // Remove combined patterns
      .replace(/400">/g, '') // Remove standalone 400">
      .replace(/">/g, '') // Remove standalone ">
      .replace(/400">/g, '') // Remove any remaining 400">
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim()
    
    return cleaned
  }

  // Parse content for code blocks, SQL queries, and formatted sections
  const parseContent = (text) => {
    const cleanedText = cleanContent(text)
    const parts = []
    let currentIndex = 0

    // Regex patterns for different content types
    const patterns = [
      {
        type: 'sql',
        regex: /```sql\s*([\s\S]*?)\s*```/gi,
        icon: '🗄️'
      },
      {
        type: 'code',
        regex: /```(?!sql)(\w+)?\s*([\s\S]*?)\s*```/gi,
        icon: '💻'
      },
      {
        type: 'inline-code',
        regex: /`([^`]+)`/g,
        icon: '⚡'
      },
      {
        type: 'bold',
        regex: /\*\*(.*?)\*\*/g,
        icon: '**'
      },
      {
        type: 'chart-suggestion',
        regex: /(?:chart|graph|visualization|plot):\s*([^\n]+)/gi,
        icon: '📊'
      },
      {
        type: 'list',
        regex: /^[\s]*[-*+]\s+(.+)$/gm,
        icon: '•'
      }
    ]

    // Find all matches
    const matches = []
    patterns.forEach(pattern => {
      let match
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags)
      while ((match = regex.exec(cleanedText)) !== null) {
        matches.push({
          type: pattern.type,
          content: match[1] || match[0],
          fullMatch: match[0],
          start: match.index,
          end: match.index + match[0].length,
          icon: pattern.icon
        })
      }
    })

    // Sort matches by position
    matches.sort((a, b) => a.start - b.start)

    // Build parts array
    matches.forEach((match, index) => {
      // Add text before match
      if (match.start > currentIndex) {
        const beforeText = cleanedText.slice(currentIndex, match.start)
        if (beforeText.trim()) {
          parts.push({
            type: 'text',
            content: beforeText
          })
        }
      }

      // Add the match
      parts.push(match)
      currentIndex = match.end
    })

    // Add remaining text
    if (currentIndex < cleanedText.length) {
      const remainingText = cleanedText.slice(currentIndex)
      if (remainingText.trim()) {
        parts.push({
          type: 'text',
          content: remainingText
        })
      }
    }

    return parts
  }

  const copyToClipboard = async (content, blockId) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedBlocks(prev => ({ ...prev, [blockId]: true }))
      toast.success('Copied to clipboard!')
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedBlocks(prev => ({ ...prev, [blockId]: false }))
      }, 2000)
    } catch (err) {
      toast.error('Failed to copy to clipboard')
    }
  }

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }

  const formatText = (text) => {
    // Handle line breaks and basic formatting
    return text.split('\n').map((line, index) => {
      if (line.trim() === '') {
        return <br key={index} />
      }
      
      // Handle bold text
      if (line.includes('**')) {
        const parts = line.split(/(\*\*.*?\*\*)/g)
        return (
          <span key={index}>
            {parts.map((part, partIndex) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={partIndex} className="font-semibold text-gray-900 dark:text-white">
                    {part.slice(2, -2)}
                  </strong>
                )
              }
              return part
            })}
          </span>
        )
      }
      
      return <span key={index}>{line}</span>
    })
  }

  const renderCodeBlock = (content, language, blockId) => {
    const isExpanded = expandedSections[blockId] !== false
    const isCopied = copiedBlocks[blockId]
    
    // Clean the content to remove any HTML artifacts using the same aggressive cleaning
    const cleanContent = cleanCodeContent(content)
    
    // Debug: Log the original and cleaned content
    console.log('Original content:', content)
    console.log('Cleaned content:', cleanContent)

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="my-4 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600 max-w-full"
      >
        {/* Code Block Header */}
        <div className="flex items-center justify-between px-4 py-2 bg-gray-200 dark:bg-gray-600 border-b border-gray-300 dark:border-gray-500">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {language ? language.toUpperCase() : 'CODE'}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {cleanContent.split('\n').length} lines
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => toggleSection(blockId)}
              className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
            >
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            
            <button
              onClick={() => copyToClipboard(cleanContent, blockId)}
              className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
            >
              {isCopied ? <Check size={16} className="text-green-600 dark:text-green-400" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        {/* Code Content */}
        {isExpanded && (
          <motion.pre
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="p-4 overflow-x-auto text-sm text-gray-800 dark:text-gray-200 font-mono leading-relaxed max-w-full break-words bg-white dark:bg-gray-800"
            dangerouslySetInnerHTML={{
              __html: highlightCode(cleanContent, language)
            }}
          />
        )}
      </motion.div>
    )
  }

  const renderInlineCode = (content) => (
    <code className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded text-sm font-mono">
      {content}
    </code>
  )

  const renderList = (items) => (
    <ul className="my-2 space-y-1">
      {items.map((item, index) => (
        <li key={index} className="flex items-start space-x-2">
          <span className="text-indigo-500 mt-1">•</span>
          <span className="text-gray-700 dark:text-gray-300">{item}</span>
        </li>
      ))}
    </ul>
  )

  const renderChartSuggestion = (content) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="my-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 rounded-lg"
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <span className="text-white text-lg">📊</span>
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
            Visualization Suggestion
          </h4>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            {content}
          </p>
        </div>
      </div>
    </motion.div>
  )

  const renderJsonResponse = (jsonData) => {
    const responseType = getResponseType(jsonData)
    
    switch (responseType) {
      case 'combined':
        return renderCombinedResponse(jsonData)
      case 'sql':
        return renderSqlResponse(jsonData)
      case 'chart':
        return renderChartResponse(jsonData)
      case 'analysis':
        return renderAnalysisResponse(jsonData)
      case 'explain':
        return renderExplainResponse(jsonData)
      default:
        return renderGenericResponse(jsonData)
    }
  }

  const renderSqlResponse = (jsonData) => {
    const { sql, description } = jsonData
    const queryId = `sql-${Date.now()}`
    const isExecuting = sqlExecutionState[queryId] === 'executing'
    const hasResults = sqlResults[queryId]
    
    return (
      <div className="space-y-6">
        {/* SQL Query Section */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-semibold">SQL</span>
              </div>
              <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                Query
              </h4>
            </div>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => executeSql(sql, description, queryId)}
                disabled={isExecuting}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 rounded-lg transition-all duration-200"
              >
                {isExecuting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    <span>Execute</span>
                  </>
                )}
              </motion.button>
              <button
                onClick={() => copyToClipboard(sql, 'sql-query')}
                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
              >
                {copiedBlocks['sql-query'] ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                <span>{copiedBlocks['sql-query'] ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-slate-100 font-mono leading-relaxed">
              {sql}
            </pre>
          </div>
        </div>

        {/* SQL Execution Results */}
        {hasResults && (
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Database size={16} className="text-white" />
              </div>
              <h4 className="text-base font-semibold text-emerald-900 dark:text-emerald-100">
                Query Results
              </h4>
            </div>
            
            {hasResults.error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 text-sm">
                  <strong>Error:</strong> {hasResults.error}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-emerald-700 dark:text-emerald-300">
                  <span>Rows returned: <strong>{hasResults.meta?.rowCount || 0}</strong></span>
                  <span>Execution time: <strong>{hasResults.meta?.executionTime || 'N/A'}</strong></span>
                </div>
                
                {hasResults.result && hasResults.result.length > 0 ? (
                  <div className="bg-white dark:bg-slate-800 rounded-lg border border-emerald-200 dark:border-emerald-700 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-emerald-100 dark:bg-emerald-900/30">
                          <tr>
                            {Object.keys(hasResults.result[0]).map((key, index) => (
                              <th key={index} className="px-4 py-2 text-left font-semibold text-emerald-800 dark:text-emerald-200">
                                {key}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {hasResults.result.slice(0, 10).map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-t border-emerald-200 dark:border-emerald-700">
                              {Object.values(row).map((value, cellIndex) => (
                                <td key={cellIndex} className="px-4 py-2 text-slate-700 dark:text-slate-300">
                                  {String(value)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {hasResults.result.length > 10 && (
                      <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-sm text-emerald-700 dark:text-emerald-300">
                        Showing first 10 rows of {hasResults.result.length} total rows
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-800 rounded-lg border border-emerald-200 dark:border-emerald-700 p-4 text-center text-slate-500 dark:text-slate-400">
                    No data returned
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Description Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📝</span>
            </div>
            <h4 className="text-base font-semibold text-blue-900 dark:text-blue-100">
              Description
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    )
  }

  const renderChartResponse = (jsonData) => {
    const { chart_type, description, data_requirements, styling_tips, sample_data } = jsonData
    
    // Generate sample data for demonstration
    const generateSampleData = (chartType) => {
      switch (chartType.toLowerCase()) {
        case 'bar chart':
          return [
            { label: 'Jan', value: 65 },
            { label: 'Feb', value: 59 },
            { label: 'Mar', value: 80 },
            { label: 'Apr', value: 81 },
            { label: 'May', value: 56 },
            { label: 'Jun', value: 55 }
          ]
        case 'line chart':
          return [
            { label: 'Week 1', value: 20 },
            { label: 'Week 2', value: 35 },
            { label: 'Week 3', value: 25 },
            { label: 'Week 4', value: 45 },
            { label: 'Week 5', value: 40 }
          ]
        case 'pie chart':
          return [
            { label: 'Desktop', value: 45 },
            { label: 'Mobile', value: 35 },
            { label: 'Tablet', value: 20 }
          ]
        case 'scatter plot':
          return [
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 25 },
            { x: 40, y: 45 },
            { x: 50, y: 40 }
          ]
        default:
          return [
            { label: 'Category A', value: 100 },
            { label: 'Category B', value: 150 },
            { label: 'Category C', value: 120 }
          ]
      }
    }

    const chartData = sample_data || generateSampleData(chart_type)
    
    return (
      <div className="space-y-6">
        {/* Chart Visualization */}
        <div className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📊</span>
            </div>
            <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              {chart_type} Visualization
            </h4>
          </div>
          <ChartRenderer 
            chartData={chartData}
            chartType={chart_type}
            title={`Sample ${chart_type}`}
          />
        </div>

        {/* Chart Type Section */}
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📊</span>
            </div>
            <h4 className="text-base font-semibold text-purple-900 dark:text-purple-100">
              Recommended Chart Type
            </h4>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-purple-100 dark:border-purple-800">
            <h5 className="text-lg font-bold text-purple-800 dark:text-purple-200 mb-2">
              {chart_type}
            </h5>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {/* Data Requirements Section */}
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📋</span>
            </div>
            <h4 className="text-base font-semibold text-emerald-900 dark:text-emerald-100">
              Data Requirements
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {data_requirements}
          </p>
        </div>

        {/* Styling Tips Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🎨</span>
            </div>
            <h4 className="text-base font-semibold text-amber-900 dark:text-amber-100">
              Styling Tips
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {styling_tips}
          </p>
        </div>
      </div>
    )
  }

  const renderAnalysisResponse = (jsonData) => {
    const { analysis, insights, recommendations, next_steps } = jsonData
    
    return (
      <div className="space-y-6">
        {/* Analysis Section */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-indigo-200 dark:border-indigo-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🔍</span>
            </div>
            <h4 className="text-base font-semibold text-indigo-900 dark:text-indigo-100">
              Analysis
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {analysis}
          </p>
        </div>

        {/* Insights Section */}
        <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">💡</span>
            </div>
            <h4 className="text-base font-semibold text-amber-900 dark:text-amber-100">
              Key Insights
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {insights}
          </p>
        </div>

        {/* Recommendations Section */}
        <div className="bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-900/20 dark:to-red-900/20 rounded-xl p-6 border border-rose-200 dark:border-rose-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🎯</span>
            </div>
            <h4 className="text-base font-semibold text-rose-900 dark:text-rose-100">
              Recommendations
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {recommendations}
          </p>
        </div>

        {/* Next Steps Section */}
        <div className="bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-cyan-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-cyan-200 dark:border-cyan-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🚀</span>
            </div>
            <h4 className="text-base font-semibold text-cyan-900 dark:text-cyan-100">
              Next Steps
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {next_steps}
          </p>
        </div>
      </div>
    )
  }

  const renderExplainResponse = (jsonData) => {
    const { explanation, summary } = jsonData
    
    return (
      <div className="space-y-6">
        {/* Explanation Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📚</span>
            </div>
            <h4 className="text-base font-semibold text-blue-900 dark:text-blue-100">
              Detailed Explanation
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {explanation}
          </p>
        </div>

        {/* Summary Section */}
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-slate-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">📝</span>
            </div>
            <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              Summary
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {summary}
          </p>
        </div>
      </div>
    )
  }

  const renderCombinedResponse = (jsonData) => {
    const { tags_detected, sql, sql_description, chart_type, chart_description, data_requirements, styling_tips, sample_data, analysis, insights, recommendations, next_steps, explanation, summary } = jsonData
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-indigo-200 dark:border-indigo-700 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🔗</span>
            </div>
            <h4 className="text-base font-semibold text-indigo-900 dark:text-indigo-100">
              Combined Response
            </h4>
          </div>
          <p className="text-slate-700 dark:text-slate-300">
            Detected tags: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{tags_detected?.join(', ')}</span>
          </p>
        </div>

        {/* SQL Section */}
        {sql && (
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-semibold">SQL</span>
              </div>
              <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                Query
              </h4>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-sm text-slate-100 font-mono leading-relaxed">
                {sql}
              </pre>
            </div>
            {sql_description && (
              <p className="mt-3 text-slate-700 dark:text-slate-300 text-sm">
                {sql_description}
              </p>
            )}
          </div>
        )}

        {/* Chart Section */}
        {chart_type && (
          <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm">📊</span>
              </div>
              <h4 className="text-base font-semibold text-purple-900 dark:text-purple-100">
                Chart Recommendation
              </h4>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-purple-100 dark:border-purple-800">
              <h5 className="text-lg font-bold text-purple-800 dark:text-purple-200 mb-2">
                {chart_type}
              </h5>
              <p className="text-slate-700 dark:text-slate-300 mb-4">
                {chart_description}
              </p>
              {sample_data && (
                <ChartRenderer 
                  chartData={sample_data}
                  chartType={chart_type}
                  title={`Sample ${chart_type}`}
                />
              )}
            </div>
          </div>
        )}

        {/* Analysis Section */}
        {analysis && (
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm">🔍</span>
              </div>
              <h4 className="text-base font-semibold text-amber-900 dark:text-amber-100">
                Analysis
              </h4>
            </div>
            <p className="text-slate-700 dark:text-slate-300 mb-4">
              {analysis}
            </p>
            {insights && (
              <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-amber-100 dark:border-amber-800">
                <h5 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">Key Insights:</h5>
                <p className="text-slate-700 dark:text-slate-300 text-sm">{insights}</p>
              </div>
            )}
          </div>
        )}

        {/* Explanation Section */}
        {explanation && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm">📚</span>
              </div>
              <h4 className="text-base font-semibold text-blue-900 dark:text-blue-100">
                Explanation
              </h4>
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              {explanation}
            </p>
            {summary && (
              <div className="mt-4 bg-white dark:bg-slate-800 rounded-lg p-4 border border-blue-100 dark:border-blue-800">
                <h5 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Summary:</h5>
                <p className="text-slate-700 dark:text-slate-300 text-sm">{summary}</p>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const renderGenericResponse = (jsonData) => {
    return (
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
          {JSON.stringify(jsonData, null, 2)}
        </pre>
      </div>
    )
  }

  // Check if this is a JSON response first
  if (isJsonResponse(content)) {
    const jsonData = parseJsonResponse(content)
    if (jsonData) {
      return renderJsonResponse(jsonData)
    }
  }

  // Fallback: If not JSON, try to extract SQL from markdown or plain text
  const extractSqlFromText = (text) => {
    // Try to find SQL in markdown code blocks
    const sqlMatch = text.match(/```sql\s*([\s\S]*?)\s*```/i)
    if (sqlMatch) {
      return {
        sql: sqlMatch[1].trim(),
        description: text.replace(/```sql[\s\S]*?```/i, '').trim() || 'SQL query extracted from response'
      }
    }
    
    // Try to find SQL in plain text (look for SELECT, INSERT, UPDATE, DELETE)
    const sqlKeywords = /(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\s+.*?;?/i
    const sqlMatch2 = text.match(sqlKeywords)
    if (sqlMatch2) {
      return {
        sql: sqlMatch2[0].trim(),
        description: text.replace(sqlMatch2[0], '').trim() || 'SQL query extracted from response'
      }
    }
    
    return null
  }

  // Try to extract SQL from text if not JSON
  const extractedSql = extractSqlFromText(content)
  if (extractedSql) {
    return renderJsonResponse(extractedSql)
  }

  const parts = parseContent(content)

  // If all else fails, show the raw content
  if (!content || content.trim() === '') {
    return (
      <div className="text-gray-500 dark:text-gray-400 italic">
        No content to display
      </div>
    )
  }

  return (
    <div className="prose prose-sm max-w-none overflow-hidden">
      {parts.map((part, index) => {
        switch (part.type) {
          case 'sql':
            return (
              <div key={index}>
                {renderCodeBlock(part.content, 'sql', `sql-${index}`)}
              </div>
            )
          
          case 'code':
            return (
              <div key={index}>
                {renderCodeBlock(part.content, part.content.split('\n')[0], `code-${index}`)}
              </div>
            )
          
          case 'inline-code':
            return (
              <span key={index}>
                {renderInlineCode(part.content)}
              </span>
            )
          
          case 'chart-suggestion':
            return (
              <div key={index}>
                {renderChartSuggestion(part.content)}
              </div>
            )
          
          case 'text':
            return (
              <div key={index} className="whitespace-pre-wrap leading-relaxed">
                {formatText(part.content)}
              </div>
            )
          
          default:
            return (
              <div key={index} className="whitespace-pre-wrap leading-relaxed">
                {part.content}
              </div>
            )
        }
      })}
    </div>
  )
}

export default ResponseFormatter
