import express from 'express'
import Joi from 'joi'
import { executeQuery, testDatabaseConnection } from '../services/database.js'
import { validateQuery } from '../middleware/validation.js'
import { 
  generateQuery, 
  generateAnalyticalQueries, 
  generateBusinessQueries,
  COMMON_COLUMNS 
} from '../services/sqlQueryGenerator.js'

const router = express.Router()

// Generate mock results based on SQL query
const generateMockResults = (query) => {
  const queryLower = query.toLowerCase()
  
  // Employee-related queries
  if (queryLower.includes('employee') || queryLower.includes('staff')) {
    return [
      { EMPLOYEE_ID: 1, NAME: 'John Doe', DEPARTMENT: 'IT', SALARY: 75000, HIRE_DATE: '2023-01-15' },
      { EMPLOYEE_ID: 2, NAME: 'Jane Smith', DEPARTMENT: 'HR', SALARY: 65000, HIRE_DATE: '2023-02-20' },
      { EMPLOYEE_ID: 3, NAME: 'Mike Johnson', DEPARTMENT: 'Finance', SALARY: 80000, HIRE_DATE: '2023-03-10' },
      { EMPLOYEE_ID: 4, NAME: 'Sarah Wilson', DEPARTMENT: 'IT', SALARY: 72000, HIRE_DATE: '2023-04-05' },
      { EMPLOYEE_ID: 5, NAME: 'David Brown', DEPARTMENT: 'Marketing', SALARY: 68000, HIRE_DATE: '2023-05-12' }
    ]
  }
  
  // Salary-related queries
  if (queryLower.includes('salary') || queryLower.includes('wage')) {
    return [
      { DEPARTMENT: 'IT', AVG_SALARY: 73500, MIN_SALARY: 72000, MAX_SALARY: 75000, EMPLOYEE_COUNT: 2 },
      { DEPARTMENT: 'HR', AVG_SALARY: 65000, MIN_SALARY: 65000, MAX_SALARY: 65000, EMPLOYEE_COUNT: 1 },
      { DEPARTMENT: 'Finance', AVG_SALARY: 80000, MIN_SALARY: 80000, MAX_SALARY: 80000, EMPLOYEE_COUNT: 1 },
      { DEPARTMENT: 'Marketing', AVG_SALARY: 68000, MIN_SALARY: 68000, MAX_SALARY: 68000, EMPLOYEE_COUNT: 1 }
    ]
  }
  
  // Department queries
  if (queryLower.includes('department') || queryLower.includes('dept')) {
    return [
      { DEPARTMENT_ID: 1, DEPARTMENT_NAME: 'Information Technology', MANAGER: 'John Doe', EMPLOYEE_COUNT: 2 },
      { DEPARTMENT_ID: 2, DEPARTMENT_NAME: 'Human Resources', MANAGER: 'Jane Smith', EMPLOYEE_COUNT: 1 },
      { DEPARTMENT_ID: 3, DEPARTMENT_NAME: 'Finance', MANAGER: 'Mike Johnson', EMPLOYEE_COUNT: 1 },
      { DEPARTMENT_ID: 4, DEPARTMENT_NAME: 'Marketing', MANAGER: 'David Brown', EMPLOYEE_COUNT: 1 }
    ]
  }
  
  // Count queries
  if (queryLower.includes('count') || queryLower.includes('total')) {
    return [
      { TOTAL_COUNT: 5, DESCRIPTION: 'Total records found' }
    ]
  }
  
  // Default mock data
  return [
    { ID: 1, NAME: 'Sample Record 1', VALUE: 100, CREATED_AT: '2024-01-15' },
    { ID: 2, NAME: 'Sample Record 2', VALUE: 200, CREATED_AT: '2024-01-16' },
    { ID: 3, NAME: 'Sample Record 3', VALUE: 300, CREATED_AT: '2024-01-17' }
  ]
}

// SQL query execution endpoint
router.post('/execute', validateQuery, async (req, res) => {
  try {
    const { query, description } = req.body
    
    console.log('🔍 Received SQL Query:')
    console.log('📝 Description:', description)
    console.log('💾 Query:', query)
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    // For now, just simulate query execution without database
    console.log('🔍 Database connection not configured - simulating query execution')
    console.log('📝 This is where your SQL query would be executed against Oracle database')
    console.log('💡 To enable real database execution, configure Oracle connection in .env file')
    
    // Simulate query execution time
    const startTime = Date.now()
    await new Promise(resolve => setTimeout(resolve, 100)) // Simulate 100ms execution
    const executionTime = Date.now() - startTime
    
    // Generate mock results based on query type
    const mockResults = generateMockResults(query)
    
    console.log('✅ Query simulation completed')
    console.log('📊 Simulated result rows:', mockResults.length)
    console.log('⏱️  Simulated execution time:', `${executionTime}ms`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'Query simulated successfully (no database connection configured)',
      data: {
        query,
        description,
        result: mockResults,
        meta: {
          rowCount: mockResults.length,
          executionTime: `${executionTime}ms`,
          timestamp: new Date().toISOString(),
          note: 'This is simulated data - configure Oracle database for real results'
        }
      }
    })
    
  } catch (error) {
    console.error('❌ SQL Execution Error:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Query:', req.body.query)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(400).json({
      success: false,
      error: 'Query execution failed',
      message: error.message,
      query: req.body.query,
      timestamp: new Date().toISOString()
    })
  }
})

// Test database connection endpoint
router.get('/test-connection', async (req, res) => {
  try {
    const dbStatus = await testDatabaseConnection()
    
    res.json({
      success: true,
      message: 'Database connection test completed',
      database: dbStatus,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'Database connection failed',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Get database schema information
router.get('/schema', async (req, res) => {
  try {
    const dbStatus = await testDatabaseConnection()
    if (!dbStatus.connected) {
      return res.status(503).json({
        success: false,
        error: 'Database connection failed',
        message: 'Unable to connect to Oracle database'
      })
    }
    
    // Query to get table information
    const schemaQuery = `
      SELECT 
        table_name,
        owner as schema_name
      FROM all_tables 
      WHERE owner = UPPER('${process.env.ORACLE_USER || 'SYSTEM'}')
      ORDER BY table_name
    `
    
    const result = await executeQuery(schemaQuery)
    
    res.json({
      success: true,
      message: 'Schema information retrieved successfully',
      data: {
        tables: result.rows || [],
        count: result.rows?.length || 0
      },
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Schema Query Error:', error.message)
    
    res.status(400).json({
      success: false,
      error: 'Schema query failed',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Generate dynamic SQL query endpoint
router.post('/generate', async (req, res) => {
  try {
    const { 
      tableName, 
      columns = ['*'], 
      filters = {}, 
      sorting = {}, 
      pagination = {}, 
      dbType = 'oracle',
      joins = [],
      groupBy = [],
      having = {}
    } = req.body
    
    console.log('🔧 Generating SQL Query:')
    console.log('📋 Table:', tableName)
    console.log('📊 Columns:', columns)
    console.log('🔍 Filters:', filters)
    console.log('📈 Sorting:', sorting)
    console.log('📄 Pagination:', pagination)
    console.log('🗄️  Database Type:', dbType)
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    // Generate the query
    const result = generateQuery({
      tableName,
      columns,
      filters,
      sorting,
      pagination,
      dbType,
      joins,
      groupBy,
      having
    })
    
    console.log('✅ Query generated successfully')
    console.log('📝 Generated Query:')
    console.log(result.query)
    console.log('📊 Query Metadata:', result.metadata)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'SQL query generated successfully',
      data: {
        query: result.query,
        metadata: result.metadata,
        timestamp: new Date().toISOString()
      }
    })
    
  } catch (error) {
    console.error('❌ Query Generation Error:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Request:', req.body)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(400).json({
      success: false,
      error: 'Query generation failed',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Generate analytical queries endpoint
router.post('/analytical', async (req, res) => {
  try {
    const { 
      type, 
      tableName, 
      column, 
      filters = {}, 
      dbType = 'oracle',
      limit = 10,
      startDate,
      endDate,
      dateColumn = 'created_at'
    } = req.body
    
    console.log('📊 Generating Analytical Query:')
    console.log('🔬 Type:', type)
    console.log('📋 Table:', tableName)
    console.log('📊 Column:', column)
    console.log('🗄️  Database Type:', dbType)
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    let result
    
    switch (type) {
      case 'count':
        result = generateAnalyticalQueries.count(tableName, filters, dbType)
        break
      case 'distinct':
        if (!column) throw new Error('Column is required for distinct query')
        result = generateAnalyticalQueries.distinct(tableName, column, filters, dbType)
        break
      case 'summary':
        if (!column) throw new Error('Column is required for summary query')
        result = generateAnalyticalQueries.summary(tableName, column, filters, dbType)
        break
      case 'recent':
        result = generateAnalyticalQueries.recent(tableName, limit, dateColumn, dbType)
        break
      case 'dateRange':
        if (!startDate || !endDate) throw new Error('Start date and end date are required for date range query')
        result = generateAnalyticalQueries.byDateRange(tableName, startDate, endDate, dateColumn, dbType)
        break
      default:
        throw new Error(`Unknown analytical query type: ${type}`)
    }
    
    console.log('✅ Analytical query generated successfully')
    console.log('📝 Generated Query:')
    console.log(result.query)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'Analytical query generated successfully',
      data: {
        query: result.query,
        metadata: result.metadata,
        type: type,
        timestamp: new Date().toISOString()
      }
    })
    
  } catch (error) {
    console.error('❌ Analytical Query Generation Error:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Request:', req.body)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(400).json({
      success: false,
      error: 'Analytical query generation failed',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Generate business queries endpoint
router.post('/business', async (req, res) => {
  try {
    const { 
      type, 
      tableName, 
      status, 
      valueColumn, 
      limit = 10,
      dbType = 'oracle',
      dateColumn = 'created_at'
    } = req.body
    
    console.log('💼 Generating Business Query:')
    console.log('🔬 Type:', type)
    console.log('📋 Table:', tableName)
    console.log('🗄️  Database Type:', dbType)
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    let result
    
    switch (type) {
      case 'active':
        result = generateBusinessQueries.getActive(tableName, dbType)
        break
      case 'byStatus':
        if (!status) throw new Error('Status is required for status query')
        result = generateBusinessQueries.getByStatus(tableName, status, dbType)
        break
      case 'today':
        result = generateBusinessQueries.getToday(tableName, dateColumn, dbType)
        break
      case 'topByValue':
        if (!valueColumn) throw new Error('Value column is required for top by value query')
        result = generateBusinessQueries.getTopByValue(tableName, valueColumn, limit, dbType)
        break
      default:
        throw new Error(`Unknown business query type: ${type}`)
    }
    
    console.log('✅ Business query generated successfully')
    console.log('📝 Generated Query:')
    console.log(result.query)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'Business query generated successfully',
      data: {
        query: result.query,
        metadata: result.metadata,
        type: type,
        timestamp: new Date().toISOString()
      }
    })
    
  } catch (error) {
    console.error('❌ Business Query Generation Error:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Request:', req.body)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(400).json({
      success: false,
      error: 'Business query generation failed',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Get available common columns endpoint
router.get('/columns', (req, res) => {
  try {
    console.log('📋 Retrieving common columns list')
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'Common columns retrieved successfully',
      data: {
        columns: COMMON_COLUMNS,
        count: Object.keys(COMMON_COLUMNS).length,
        categories: {
          identifiers: ['ID', 'UUID', 'GUID'],
          timestamps: ['CREATED_AT', 'UPDATED_AT', 'DELETED_AT', 'CREATED_DATE', 'UPDATED_DATE', 'MODIFIED_DATE'],
          status: ['STATUS', 'IS_ACTIVE', 'IS_DELETED', 'IS_ENABLED', 'IS_VISIBLE'],
          names: ['NAME', 'TITLE', 'DESCRIPTION', 'FULL_NAME', 'FIRST_NAME', 'LAST_NAME'],
          contact: ['EMAIL', 'PHONE', 'ADDRESS', 'CITY', 'STATE', 'COUNTRY', 'ZIP_CODE', 'POSTAL_CODE'],
          business: ['COMPANY', 'DEPARTMENT', 'POSITION', 'ROLE', 'TYPE', 'CATEGORY'],
          financial: ['AMOUNT', 'PRICE', 'COST', 'VALUE', 'SALARY', 'REVENUE', 'PROFIT'],
          quantities: ['QUANTITY', 'COUNT', 'TOTAL', 'NUMBER'],
          dates: ['DATE', 'START_DATE', 'END_DATE', 'DUE_DATE', 'EXPIRY_DATE'],
          user_tracking: ['CREATED_BY', 'UPDATED_BY', 'USER_ID', 'OWNER_ID'],
          additional: ['NOTES', 'COMMENTS', 'TAGS', 'PRIORITY', 'LEVEL', 'RANK', 'ORDER', 'SORT_ORDER']
        }
      },
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Columns Retrieval Error:')
    console.error('🔍 Error:', error.message)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve common columns',
      message: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// Execute generated query endpoint
router.post('/execute-generated', validateQuery, async (req, res) => {
  try {
    const { query, description, dbType = 'oracle' } = req.body
    
    console.log('🚀 Executing Generated SQL Query:')
    console.log('📝 Description:', description)
    console.log('💾 Query:', query)
    console.log('🗄️  Database Type:', dbType)
    console.log('⏰ Timestamp:', new Date().toISOString())
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    // For now, just simulate query execution without database
    console.log('🔍 Database connection not configured - simulating query execution')
    console.log('📝 This is where your generated SQL query would be executed against the database')
    console.log('💡 To enable real database execution, configure database connection in .env file')
    
    // Simulate query execution time
    const startTime = Date.now()
    await new Promise(resolve => setTimeout(resolve, 150)) // Simulate 150ms execution
    const executionTime = Date.now() - startTime
    
    // Generate mock results based on query type
    const mockResults = generateMockResults(query)
    
    console.log('✅ Generated query simulation completed')
    console.log('📊 Simulated result rows:', mockResults.length)
    console.log('⏱️  Simulated execution time:', `${executionTime}ms`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.json({
      success: true,
      message: 'Generated query simulated successfully (no database connection configured)',
      data: {
        query,
        description,
        result: mockResults,
        meta: {
          rowCount: mockResults.length,
          executionTime: `${executionTime}ms`,
          timestamp: new Date().toISOString(),
          note: 'This is simulated data - configure database connection for real results'
        }
      }
    })
    
  } catch (error) {
    console.error('❌ Generated Query Execution Error:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Query:', req.body.query)
    console.error('⏰ Timestamp:', new Date().toISOString())
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    res.status(400).json({
      success: false,
      error: 'Generated query execution failed',
      message: error.message,
      query: req.body.query,
      timestamp: new Date().toISOString()
    })
  }
})

export default router
