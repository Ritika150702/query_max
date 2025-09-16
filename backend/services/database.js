import oracledb from 'oracledb'

// Oracle database configuration
const dbConfig = {
  user: process.env.ORACLE_USER || 'SCPOMGR',
  password: process.env.ORACLE_PASSWORD || 'SCPOMGR',
  connectString: `${process.env.ORACLE_HOST || '65.20.86.131'}:${process.env.ORACLE_PORT || 1521}/${process.env.ORACLE_SID || 'test'}`,
  poolMin: 1,
  poolMax: 10,
  poolIncrement: 1,
  poolTimeout: 60,
  poolPingInterval: 60,
  poolValidate: (pool, connection) => {
    return connection && connection.isConnected()
  }
}

// Initialize Oracle client
let pool = null

const initializePool = async () => {
  try {
    // Set Oracle client configuration
    oracledb.initOracleClient()
    
    // Create connection pool
    pool = await oracledb.createPool(dbConfig)
    console.log('✅ Oracle connection pool created successfully')
    return true
  } catch (error) {
    console.error('❌ Failed to create Oracle connection pool:', error.message)
    return false
  }
}

// Test database connection
export const testDatabaseConnection = async () => {
  try {
    if (!pool) {
      const initialized = await initializePool()
      if (!initialized) {
        return {
          connected: false,
          error: 'Failed to initialize connection pool',
          timestamp: new Date().toISOString()
        }
      }
    }
    
    const connection = await pool.getConnection()
    const result = await connection.execute('SELECT 1 as test FROM DUAL')
    await connection.close()
    
    return {
      connected: true,
      message: 'Database connection successful',
      timestamp: new Date().toISOString(),
      poolStatus: {
        connectionsOpen: pool.connectionsOpen,
        connectionsInUse: pool.connectionsInUse
      }
    }
  } catch (error) {
    console.error('❌ Database connection test failed:', error.message)
    return {
      connected: false,
      error: error.message,
      timestamp: new Date().toISOString()
    }
  }
}

// Execute SQL query
export const executeQuery = async (query, bindParams = {}) => {
  let connection = null
  const startTime = Date.now()
  
  try {
    if (!pool) {
      const initialized = await initializePool()
      if (!initialized) {
        throw new Error('Failed to initialize database connection pool')
      }
    }
    
    connection = await pool.getConnection()
    
    console.log('🔗 Database connection established')
    console.log('📝 Executing query:', query.substring(0, 100) + (query.length > 100 ? '...' : ''))
    
    const result = await connection.execute(query, bindParams, {
      autoCommit: true,
      maxRows: 1000, // Limit results for safety
      outFormat: oracledb.OUT_FORMAT_OBJECT
    })
    
    const executionTime = Date.now() - startTime
    
    console.log('✅ Query executed successfully')
    console.log(`⏱️  Execution time: ${executionTime}ms`)
    console.log(`📊 Rows returned: ${result.rows?.length || 0}`)
    
    return {
      rows: result.rows || [],
      meta: {
        executionTime: `${executionTime}ms`,
        rowCount: result.rows?.length || 0,
        timestamp: new Date().toISOString()
      }
    }
    
  } catch (error) {
    const executionTime = Date.now() - startTime
    
    console.error('❌ Query execution failed:')
    console.error('🔍 Error:', error.message)
    console.error('📝 Query:', query)
    console.error(`⏱️  Failed after: ${executionTime}ms`)
    
    throw new Error(`Query execution failed: ${error.message}`)
    
  } finally {
    if (connection) {
      try {
        await connection.close()
        console.log('🔌 Database connection closed')
      } catch (closeError) {
        console.error('⚠️  Error closing database connection:', closeError.message)
      }
    }
  }
}

// Close database pool
export const closePool = async () => {
  try {
    if (pool) {
      await pool.close(10) // Wait up to 10 seconds for connections to close
      pool = null
      console.log('🔌 Oracle connection pool closed')
    }
  } catch (error) {
    console.error('❌ Error closing connection pool:', error.message)
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, closing database connections...')
  await closePool()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, closing database connections...')
  await closePool()
  process.exit(0)
})

export default {
  testDatabaseConnection,
  executeQuery,
  closePool
}



