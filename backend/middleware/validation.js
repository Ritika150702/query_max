import Joi from 'joi'

// SQL query validation schema
const sqlQuerySchema = Joi.object({
  query: Joi.string()
    .required()
    .min(1)
    .max(10000)
    .pattern(/^[\s\S]*$/)
    .messages({
      'string.empty': 'SQL query cannot be empty',
      'string.min': 'SQL query must be at least 1 character long',
      'string.max': 'SQL query cannot exceed 10,000 characters',
      'any.required': 'SQL query is required'
    }),
  description: Joi.string()
    .optional()
    .max(500)
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    })
})

// Middleware to validate SQL query requests
export const validateQuery = (req, res, next) => {
  const { error, value } = sqlQuerySchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  })
  
  if (error) {
    const errorDetails = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
      value: detail.context?.value
    }))
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: 'Invalid request data',
      details: errorDetails,
      timestamp: new Date().toISOString()
    })
  }
  
  // Additional security checks
  const query = value.query.toLowerCase().trim()
  
  // Check for potentially dangerous operations
  const dangerousPatterns = [
    /drop\s+table/i,
    /truncate\s+table/i,
    /delete\s+from/i,
    /update\s+.*\s+set/i,
    /insert\s+into/i,
    /create\s+table/i,
    /alter\s+table/i,
    /grant\s+/i,
    /revoke\s+/i,
    /exec\s+/i,
    /execute\s+/i,
    /sp_/i,
    /xp_/i
  ]
  
  const dangerousOperation = dangerousPatterns.find(pattern => pattern.test(query))
  
  if (dangerousOperation) {
    return res.status(403).json({
      success: false,
      error: 'Query not allowed',
      message: 'This query contains potentially dangerous operations and is not allowed for security reasons',
      blockedPattern: dangerousOperation.source,
      timestamp: new Date().toISOString()
    })
  }
  
  // Only allow SELECT statements for now
  if (!query.startsWith('select')) {
    return res.status(403).json({
      success: false,
      error: 'Query type not allowed',
      message: 'Only SELECT queries are currently allowed for security reasons',
      timestamp: new Date().toISOString()
    })
  }
  
  req.body = value
  next()
}

// Middleware to validate general requests
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    })
    
    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }))
      
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: 'Invalid request data',
        details: errorDetails,
        timestamp: new Date().toISOString()
      })
    }
    
    req.body = value
    next()
  }
}





