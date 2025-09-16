import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY

// OpenAI API client
const openaiApi = axios.create({
  baseURL: 'https://api.openai.com/v1',
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  },
})

// Backend API client
const backendApi = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Detect tags in user message
const detectTags = (message) => {
  const tags = []
  const messageLower = message.toLowerCase()
  
  if (messageLower.includes('#sql') || messageLower.includes('@sql')) {
    tags.push('sql')
  }
  if (messageLower.includes('#chart') || messageLower.includes('@chart') || messageLower.includes('#visualization') || messageLower.includes('@visualization')) {
    tags.push('chart')
  }
  if (messageLower.includes('#analysis') || messageLower.includes('@analysis')) {
    tags.push('analysis')
  }
  if (messageLower.includes('#explain') || messageLower.includes('@explain')) {
    tags.push('explain')
  }
  
  return tags
}

// Get system prompt based on detected tags
const getSystemPrompt = (tags) => {
  // Handle multiple tags - create a combined response
  if (tags.length > 1) {
    const hasSql = tags.includes('sql')
    const hasChart = tags.includes('chart')
    const hasAnalysis = tags.includes('analysis')
    const hasExplain = tags.includes('explain')
    
    let responseFormat = {
      "response_type": "combined",
      "tags_detected": tags
    }
    
    if (hasSql) {
      responseFormat.sql = "YOUR_SQL_QUERY_HERE"
      responseFormat.sql_description = "YOUR_SQL_DESCRIPTION_HERE"
    }
    
    if (hasChart) {
      responseFormat.chart_type = "RECOMMENDED_CHART_TYPE"
      responseFormat.chart_description = "EXPLANATION_OF_WHY_THIS_CHART_IS_BEST"
      responseFormat.data_requirements = "WHAT_DATA_IS_NEEDED"
      responseFormat.styling_tips = "DESIGN_AND_COLOR_RECOMMENDATIONS"
      responseFormat.sample_data = [
        {"label": "Category A", "value": 100},
        {"label": "Category B", "value": 150},
        {"label": "Category C", "value": 120}
      ]
    }
    
    if (hasAnalysis) {
      responseFormat.analysis = "DETAILED_ANALYSIS_OF_THE_DATA"
      responseFormat.insights = "KEY_INSIGHTS_AND_PATTERNS_FOUND"
      responseFormat.recommendations = "ACTIONABLE_RECOMMENDATIONS"
      responseFormat.next_steps = "SUGGESTED_NEXT_STEPS_FOR_DEEPER_ANALYSIS"
    }
    
    if (hasExplain) {
      responseFormat.explanation = "DETAILED_EXPLANATION"
      responseFormat.summary = "SUMMARY_OF_THE_EXPLANATION"
    }
    
    return `You are Query Max AI, a specialized data analysis and visualization assistant by Optin Solutions.

IMPORTANT: You must ALWAYS respond with a valid JSON object that includes ALL requested components based on the detected tags: ${tags.join(', ')}

Response format:
${JSON.stringify(responseFormat, null, 2)}

Rules:
1. Include ALL sections for the detected tags: ${tags.join(', ')}
2. For SQL: Provide clean, executable SQL query and clear description
3. For Chart: Recommend appropriate chart type with sample data and styling tips
4. For Analysis: Provide detailed analysis, insights, recommendations, and next steps
5. For Explain: Provide detailed explanation and summary
6. Do NOT include any markdown formatting or HTML tags
7. The JSON must be valid and parseable
8. Keep all content professional and informative

Always respond with valid JSON only.`
  }
  
  // Single tag responses
  if (tags.includes('sql')) {
    return `You are Query Max AI, a specialized data analysis and visualization assistant by Optin Solutions. 

IMPORTANT: You must ALWAYS respond with a valid JSON object in the following format:

{
  "sql": "YOUR_SQL_QUERY_HERE",
  "description": "YOUR_DESCRIPTION_HERE"
}

Rules:
1. The "sql" field should contain ONLY the SQL query without any markdown formatting, code blocks, or explanations
2. The "description" field should contain a clear explanation of what the query does
3. Do NOT include any markdown formatting like \`\`\`sql\`\`\` or \`\`\`json\`\`\`
4. Do NOT include any HTML tags or styling
5. The JSON must be valid and parseable
6. Keep the SQL query clean and executable
7. Keep the description concise but informative

Example response format:
{
  "sql": "SELECT AVG(salary) AS average_salary FROM employees WHERE department = 'IT';",
  "description": "This query calculates the average salary for employees in the IT department."
}

Always respond with valid JSON only.`
  }
  
  if (tags.includes('chart')) {
    return `You are Query Max AI, a specialized data visualization assistant by Optin Solutions.

IMPORTANT: You must ALWAYS respond with a valid JSON object in the following format:

{
  "chart_type": "RECOMMENDED_CHART_TYPE",
  "description": "EXPLANATION_OF_WHY_THIS_CHART_IS_BEST",
  "data_requirements": "WHAT_DATA_IS_NEEDED",
  "styling_tips": "DESIGN_AND_COLOR_RECOMMENDATIONS",
  "sample_data": [
    {"label": "Category A", "value": 100},
    {"label": "Category B", "value": 150},
    {"label": "Category C", "value": 120}
  ]
}

Rules:
1. Recommend the most appropriate chart type for the data
2. Explain why this chart type is best
3. Specify what data is needed
4. Provide styling and design tips
5. Include sample_data array with realistic sample data for the chart
6. For line charts and scatter plots, use "x" and "y" properties instead of "label" and "value"
7. Keep responses concise but informative

Example response format:
{
  "chart_type": "Bar Chart",
  "description": "Bar charts are perfect for comparing categorical data across different groups.",
  "data_requirements": "Categorical data with numerical values for comparison",
  "styling_tips": "Use contrasting colors for different categories, keep labels readable",
  "sample_data": [
    {"label": "Q1", "value": 65},
    {"label": "Q2", "value": 59},
    {"label": "Q3", "value": 80},
    {"label": "Q4", "value": 81}
  ]
}

Always respond with valid JSON only.`
  }
  
  if (tags.includes('analysis')) {
    return `You are Query Max AI, a specialized data analysis assistant by Optin Solutions.

IMPORTANT: You must ALWAYS respond with a valid JSON object in the following format:

{
  "analysis": "DETAILED_ANALYSIS_OF_THE_DATA",
  "insights": "KEY_INSIGHTS_AND_PATTERNS_FOUND",
  "recommendations": "ACTIONABLE_RECOMMENDATIONS",
  "next_steps": "SUGGESTED_NEXT_STEPS_FOR_DEEPER_ANALYSIS"
}

Rules:
1. Provide detailed analysis of the data or situation
2. Identify key insights and patterns
3. Give actionable recommendations
4. Suggest next steps for further analysis
5. Keep responses comprehensive but clear

Always respond with valid JSON only.`
  }
  
  // Default chat mode
  return `You are Query Max AI, a helpful assistant by Optin Solutions. You can help with:

- General questions and conversations
- Data analysis and SQL queries (use #sql tag)
- Data visualization recommendations (use #chart tag)  
- Data analysis and insights (use #analysis tag)
- Explaining complex topics (use #explain tag)

Respond naturally and helpfully. If the user needs specific data-related help, suggest using the appropriate tag:
- #sql for SQL queries
- #chart for visualization recommendations
- #analysis for data analysis
- #explain for detailed explanations

Be friendly, professional, and helpful in all your responses.`
}

export const sendMessage = async (message, conversationHistory = []) => {
  try {
    const detectedTags = detectTags(message)
    const systemPrompt = getSystemPrompt(detectedTags)
    
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      ...conversationHistory,
      {
        role: 'user',
        content: message
      }
    ]

    const response = await openaiApi.post('/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
      stream: false
    })

    console.log('API Response:', response.data)
    console.log('Message content:', response.data.choices[0].message.content)

    return {
      success: true,
      message: response.data.choices[0].message.content,
      usage: response.data.usage
    }
  } catch (error) {
    console.error('API Error:', error)
    
    if (error.response?.status === 401) {
      throw new Error('Invalid API key. Please check your configuration.')
    } else if (error.response?.status === 429) {
      throw new Error('Rate limit exceeded. Please try again later.')
    } else if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.')
    } else {
      throw new Error('Failed to send message. Please check your connection and try again.')
    }
  }
}

// Execute SQL query on backend
export const executeSqlQuery = async (query, description = '') => {
  try {
    console.log('🚀 Sending SQL query to backend:', query)
    console.log('🌐 Backend URL:', backendApi.defaults.baseURL)
    
    const response = await backendApi.post('/sql/execute', {
      query: query,
      description: description
    })
    
    console.log('✅ Backend response:', response.data)
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    }
  } catch (error) {
    console.error('❌ Backend SQL execution error:')
    console.error('Error type:', error.name)
    console.error('Error message:', error.message)
    console.error('Error code:', error.code)
    console.error('Response data:', error.response?.data)
    console.error('Request URL:', error.config?.url)
    console.error('Request method:', error.config?.method)
    
    // Check if it's a network error
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      return {
        success: false,
        error: 'Backend server is not running. Please start the backend server with: cd backend && npm run dev',
        details: {
          type: 'connection_error',
          suggestion: 'Make sure the backend server is running on port 5000'
        }
      }
    }
    
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      details: error.response?.data
    }
  }
}

// Test backend connection
export const testBackendConnection = async () => {
  try {
    const response = await backendApi.get('/health')
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

export default openaiApi
