// Clean HTML tags and formatting from code content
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

// Simple syntax highlighting for SQL and common programming languages
export const highlightSQL = (code) => {
  // Clean the code first
  const cleanCode = cleanCodeContent(code)
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER',
    'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'UNION', 'INSERT', 'UPDATE',
    'DELETE', 'CREATE', 'ALTER', 'DROP', 'TABLE', 'INDEX', 'VIEW', 'PROCEDURE',
    'FUNCTION', 'TRIGGER', 'DATABASE', 'SCHEMA', 'AS', 'AND', 'OR', 'NOT',
    'IN', 'EXISTS', 'BETWEEN', 'LIKE', 'IS', 'NULL', 'DISTINCT', 'COUNT',
    'SUM', 'AVG', 'MIN', 'MAX', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'IF', 'WHILE', 'FOR', 'LOOP', 'RETURN', 'DECLARE', 'SET', 'BEGIN',
    'COMMIT', 'ROLLBACK', 'TRANSACTION', 'PRIMARY', 'KEY', 'FOREIGN',
    'REFERENCES', 'CONSTRAINT', 'DEFAULT', 'AUTO_INCREMENT', 'UNIQUE',
    'CHECK', 'LIMIT', 'OFFSET', 'TOP', 'DISTINCT', 'ALL', 'ANY', 'SOME'
  ]

  const functions = [
    'CONCAT', 'SUBSTRING', 'LENGTH', 'UPPER', 'LOWER', 'TRIM', 'REPLACE',
    'ROUND', 'CEIL', 'FLOOR', 'ABS', 'SQRT', 'POW', 'LOG', 'EXP',
    'SIN', 'COS', 'TAN', 'RAND', 'NOW', 'CURDATE', 'CURTIME', 'DATE',
    'YEAR', 'MONTH', 'DAY', 'HOUR', 'MINUTE', 'SECOND', 'DATEDIFF',
    'DATE_ADD', 'DATE_SUB', 'STR_TO_DATE', 'DATE_FORMAT', 'COALESCE',
    'ISNULL', 'IFNULL', 'NULLIF', 'CAST', 'CONVERT'
  ]

  const operators = ['=', '!=', '<>', '<', '>', '<=', '>=', '+', '-', '*', '/', '%', '||', '&&']

  let highlighted = cleanCode

  // Highlight keywords (case insensitive)
  keywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
    highlighted = highlighted.replace(regex, `<span class="text-blue-400 font-semibold">${keyword}</span>`)
  })

  // Highlight functions
  functions.forEach(func => {
    const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi')
    highlighted = highlighted.replace(regex, `<span class="text-yellow-400 font-semibold">${func}</span>(`)
  })

  // Highlight strings
  highlighted = highlighted.replace(/'([^']*)'/g, '<span class="text-green-400">\'$1\'</span>')
  highlighted = highlighted.replace(/"([^"]*)"/g, '<span class="text-green-400">"$1"</span>')

  // Highlight numbers
  highlighted = highlighted.replace(/\b(\d+\.?\d*)\b/g, '<span class="text-purple-400">$1</span>')

  // Highlight comments
  highlighted = highlighted.replace(/--.*$/gm, '<span class="text-gray-500 italic">$&</span>')
  highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, '<span class="text-gray-500 italic">$&</span>')

  // Highlight operators
  operators.forEach(op => {
    const escapedOp = op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`\\s${escapedOp}\\s`, 'g')
    highlighted = highlighted.replace(regex, ` <span class="text-red-400 font-bold">${op}</span> `)
  })

  return highlighted
}

export const highlightCode = (code, language) => {
  // Clean the code first
  const cleanCode = cleanCodeContent(code)
  
  if (language === 'sql' || language === 'SQL') {
    return highlightSQL(cleanCode)
  }

  // Basic highlighting for other languages
  const commonKeywords = [
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
    'return', 'function', 'var', 'let', 'const', 'class', 'interface', 'type',
    'import', 'export', 'from', 'as', 'default', 'async', 'await', 'try',
    'catch', 'finally', 'throw', 'new', 'this', 'super', 'extends', 'implements',
    'public', 'private', 'protected', 'static', 'abstract', 'final', 'volatile',
    'synchronized', 'transient', 'native', 'strictfp', 'package', 'import'
  ]

  let highlighted = cleanCode

  // Highlight keywords
  commonKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(regex, `<span class="text-blue-400 font-semibold">${keyword}</span>`)
  })

  // Highlight strings
  highlighted = highlighted.replace(/'([^']*)'/g, '<span class="text-green-400">\'$1\'</span>')
  highlighted = highlighted.replace(/"([^"]*)"/g, '<span class="text-green-400">"$1"</span>')
  highlighted = highlighted.replace(/`([^`]*)`/g, '<span class="text-green-400">`$1`</span>')

  // Highlight numbers
  highlighted = highlighted.replace(/\b(\d+\.?\d*)\b/g, '<span class="text-purple-400">$1</span>')

  // Highlight comments
  highlighted = highlighted.replace(/\/\/.*$/gm, '<span class="text-gray-500 italic">$&</span>')
  highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, '<span class="text-gray-500 italic">$&</span>')
  highlighted = highlighted.replace(/#.*$/gm, '<span class="text-gray-500 italic">$&</span>')

  return highlighted
}
