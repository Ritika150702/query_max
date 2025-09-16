/**
 * SQL Query Generator for GPT System
 * Generates dynamic SQL queries based on common database columns
 * Supports Oracle, MySQL, PostgreSQL, and SQL Server
 */

// Common database columns that are typically available across most tables
export const COMMON_COLUMNS = {
  // Primary identifiers
  ID: 'id',
  UUID: 'uuid',
  GUID: 'guid',
  
  // Timestamps
  CREATED_AT: 'created_at',
  UPDATED_AT: 'updated_at',
  DELETED_AT: 'deleted_at',
  CREATED_DATE: 'created_date',
  UPDATED_DATE: 'updated_date',
  MODIFIED_DATE: 'modified_date',
  
  // Status and flags
  STATUS: 'status',
  IS_ACTIVE: 'is_active',
  IS_DELETED: 'is_deleted',
  IS_ENABLED: 'is_enabled',
  IS_VISIBLE: 'is_visible',
  
  // Names and descriptions
  NAME: 'name',
  TITLE: 'title',
  DESCRIPTION: 'description',
  FULL_NAME: 'full_name',
  FIRST_NAME: 'first_name',
  LAST_NAME: 'last_name',
  
  // Contact information
  EMAIL: 'email',
  PHONE: 'phone',
  ADDRESS: 'address',
  CITY: 'city',
  STATE: 'state',
  COUNTRY: 'country',
  ZIP_CODE: 'zip_code',
  POSTAL_CODE: 'postal_code',
  
  // Business fields
  COMPANY: 'company',
  DEPARTMENT: 'department',
  POSITION: 'position',
  ROLE: 'role',
  TYPE: 'type',
  CATEGORY: 'category',
  
  // Financial fields
  AMOUNT: 'amount',
  PRICE: 'price',
  COST: 'cost',
  VALUE: 'value',
  SALARY: 'salary',
  REVENUE: 'revenue',
  PROFIT: 'profit',
  
  // Quantities and counts
  QUANTITY: 'quantity',
  COUNT: 'count',
  TOTAL: 'total',
  NUMBER: 'number',
  
  // Dates
  DATE: 'date',
  START_DATE: 'start_date',
  END_DATE: 'end_date',
  DUE_DATE: 'due_date',
  EXPIRY_DATE: 'expiry_date',
  
  // User tracking
  CREATED_BY: 'created_by',
  UPDATED_BY: 'updated_by',
  USER_ID: 'user_id',
  OWNER_ID: 'owner_id',
  
  // Additional common fields
  NOTES: 'notes',
  COMMENTS: 'comments',
  TAGS: 'tags',
  PRIORITY: 'priority',
  LEVEL: 'level',
  RANK: 'rank',
  ORDER: 'order',
  SORT_ORDER: 'sort_order'
}

// Database-specific column mappings
export const DB_COLUMN_MAPPINGS = {
  oracle: {
    CREATED_AT: 'CREATED_AT',
    UPDATED_AT: 'UPDATED_AT',
    IS_ACTIVE: 'IS_ACTIVE',
    IS_DELETED: 'IS_DELETED'
  },
  mysql: {
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at',
    IS_ACTIVE: 'is_active',
    IS_DELETED: 'is_deleted'
  },
  postgresql: {
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at',
    IS_ACTIVE: 'is_active',
    IS_DELETED: 'is_deleted'
  },
  sqlserver: {
    CREATED_AT: 'CreatedAt',
    UPDATED_AT: 'UpdatedAt',
    IS_ACTIVE: 'IsActive',
    IS_DELETED: 'IsDeleted'
  }
}

/**
 * Generate SQL query based on parameters
 * @param {Object} params - Query parameters
 * @param {string} params.tableName - Name of the table
 * @param {Array} params.columns - Array of columns to select
 * @param {Object} params.filters - Filter conditions
 * @param {Object} params.sorting - Sorting options
 * @param {Object} params.pagination - Pagination options
 * @param {string} params.dbType - Database type (oracle, mysql, postgresql, sqlserver)
 * @returns {Object} Generated query and metadata
 */
export const generateQuery = (params) => {
  const {
    tableName,
    columns = ['*'],
    filters = {},
    sorting = {},
    pagination = {},
    dbType = 'oracle',
    joins = [],
    aggregations = {},
    groupBy = [],
    having = {}
  } = params

  try {
    // Validate table name
    if (!tableName || typeof tableName !== 'string') {
      throw new Error('Table name is required and must be a string')
    }

    // Sanitize table name
    const sanitizedTableName = sanitizeIdentifier(tableName)
    
    // Build SELECT clause
    const selectClause = buildSelectClause(columns, dbType)
    
    // Build FROM clause
    const fromClause = buildFromClause(sanitizedTableName, joins, dbType)
    
    // Build WHERE clause
    const whereClause = buildWhereClause(filters, dbType)
    
    // Build GROUP BY clause
    const groupByClause = buildGroupByClause(groupBy, dbType)
    
    // Build HAVING clause
    const havingClause = buildHavingClause(having, dbType)
    
    // Build ORDER BY clause
    const orderByClause = buildOrderByClause(sorting, dbType)
    
    // Build pagination clause
    const paginationClause = buildPaginationClause(pagination, dbType)
    
    // Combine all clauses
    const query = [
      selectClause,
      fromClause,
      whereClause,
      groupByClause,
      havingClause,
      orderByClause,
      paginationClause
    ].filter(clause => clause.trim()).join('\n')

    return {
      query: query.trim(),
      metadata: {
        tableName: sanitizedTableName,
        columns: columns,
        filters: filters,
        sorting: sorting,
        pagination: pagination,
        dbType: dbType,
        estimatedComplexity: calculateQueryComplexity(params)
      }
    }

  } catch (error) {
    throw new Error(`Query generation failed: ${error.message}`)
  }
}

/**
 * Build SELECT clause
 */
const buildSelectClause = (columns, dbType) => {
  if (!columns || columns.length === 0) {
    return 'SELECT *'
  }

  if (columns.includes('*')) {
    return 'SELECT *'
  }

  // Map common columns to database-specific names
  const mappedColumns = columns.map(col => {
    const mapped = mapColumnName(col, dbType)
    return sanitizeIdentifier(mapped)
  })

  return `SELECT ${mappedColumns.join(', ')}`
}

/**
 * Build FROM clause with optional joins
 */
const buildFromClause = (tableName, joins, dbType) => {
  let fromClause = `FROM ${sanitizeIdentifier(tableName)}`
  
  if (joins && joins.length > 0) {
    joins.forEach(join => {
      const joinType = join.type?.toUpperCase() || 'INNER'
      const joinTable = sanitizeIdentifier(join.table)
      const joinCondition = buildJoinCondition(join.condition, dbType)
      fromClause += `\n${joinType} JOIN ${joinTable} ON ${joinCondition}`
    })
  }
  
  return fromClause
}

/**
 * Build WHERE clause
 */
const buildWhereClause = (filters, dbType) => {
  if (!filters || Object.keys(filters).length === 0) {
    return ''
  }

  const conditions = []
  
  Object.entries(filters).forEach(([column, value]) => {
    const mappedColumn = mapColumnName(column, dbType)
    const sanitizedColumn = sanitizeIdentifier(mappedColumn)
    
    if (value === null) {
      conditions.push(`${sanitizedColumn} IS NULL`)
    } else if (Array.isArray(value)) {
      // Handle IN clause
      const placeholders = value.map((_, index) => `:param${index + 1}`).join(', ')
      conditions.push(`${sanitizedColumn} IN (${placeholders})`)
    } else if (typeof value === 'object' && value.operator) {
      // Handle custom operators
      const operator = value.operator.toUpperCase()
      const val = value.value
      
      switch (operator) {
        case 'LIKE':
          conditions.push(`${sanitizedColumn} LIKE :param1`)
          break
        case 'BETWEEN':
          conditions.push(`${sanitizedColumn} BETWEEN :param1 AND :param2`)
          break
        case 'GT':
        case 'GREATER_THAN':
          conditions.push(`${sanitizedColumn} > :param1`)
          break
        case 'LT':
        case 'LESS_THAN':
          conditions.push(`${sanitizedColumn} < :param1`)
          break
        case 'GTE':
        case 'GREATER_THAN_OR_EQUAL':
          conditions.push(`${sanitizedColumn} >= :param1`)
          break
        case 'LTE':
        case 'LESS_THAN_OR_EQUAL':
          conditions.push(`${sanitizedColumn} <= :param1`)
          break
        default:
          conditions.push(`${sanitizedColumn} = :param1`)
      }
    } else {
      // Handle simple equality
      conditions.push(`${sanitizedColumn} = :param1`)
    }
  })
  
  return conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
}

/**
 * Build GROUP BY clause
 */
const buildGroupByClause = (groupBy, dbType) => {
  if (!groupBy || groupBy.length === 0) {
    return ''
  }
  
  const mappedColumns = groupBy.map(col => {
    const mapped = mapColumnName(col, dbType)
    return sanitizeIdentifier(mapped)
  })
  
  return `GROUP BY ${mappedColumns.join(', ')}`
}

/**
 * Build HAVING clause
 */
const buildHavingClause = (having, dbType) => {
  if (!having || Object.keys(having).length === 0) {
    return ''
  }
  
  // Similar to WHERE clause but for aggregated data
  return buildWhereClause(having, dbType).replace('WHERE', 'HAVING')
}

/**
 * Build ORDER BY clause
 */
const buildOrderByClause = (sorting, dbType) => {
  if (!sorting || Object.keys(sorting).length === 0) {
    return ''
  }
  
  const orderClauses = []
  
  Object.entries(sorting).forEach(([column, direction]) => {
    const mappedColumn = mapColumnName(column, dbType)
    const sanitizedColumn = sanitizeIdentifier(mappedColumn)
    const sortDirection = direction?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC'
    orderClauses.push(`${sanitizedColumn} ${sortDirection}`)
  })
  
  return `ORDER BY ${orderClauses.join(', ')}`
}

/**
 * Build pagination clause
 */
const buildPaginationClause = (pagination, dbType) => {
  if (!pagination || (!pagination.limit && !pagination.offset)) {
    return ''
  }
  
  const { limit, offset = 0 } = pagination
  
  switch (dbType.toLowerCase()) {
    case 'oracle':
      // Oracle 12c+ syntax
      if (limit) {
        return `FETCH FIRST ${limit} ROWS ONLY`
      }
      return ''
      
    case 'mysql':
    case 'postgresql':
      let clause = ''
      if (limit) clause += `LIMIT ${limit}`
      if (offset) clause += ` OFFSET ${offset}`
      return clause
      
    case 'sqlserver':
      // SQL Server 2012+ syntax
      if (limit) {
        return `OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY`
      }
      return ''
      
    default:
      return ''
  }
}

/**
 * Build JOIN condition
 */
const buildJoinCondition = (condition, dbType) => {
  if (typeof condition === 'string') {
    return condition
  }
  
  if (condition.left && condition.right) {
    const leftColumn = sanitizeIdentifier(mapColumnName(condition.left, dbType))
    const rightColumn = sanitizeIdentifier(mapColumnName(condition.right, dbType))
    return `${leftColumn} = ${rightColumn}`
  }
  
  throw new Error('Invalid JOIN condition format')
}

/**
 * Map column names to database-specific format
 */
const mapColumnName = (column, dbType) => {
  const mapping = DB_COLUMN_MAPPINGS[dbType.toLowerCase()]
  if (mapping && mapping[column.toUpperCase()]) {
    return mapping[column.toUpperCase()]
  }
  return column
}

/**
 * Sanitize identifier to prevent SQL injection
 */
const sanitizeIdentifier = (identifier) => {
  if (!identifier || typeof identifier !== 'string') {
    throw new Error('Invalid identifier')
  }
  
  // Remove any potentially dangerous characters
  const sanitized = identifier.replace(/[^a-zA-Z0-9_$]/g, '')
  
  if (sanitized.length === 0) {
    throw new Error('Invalid identifier after sanitization')
  }
  
  return sanitized
}

/**
 * Calculate query complexity score
 */
const calculateQueryComplexity = (params) => {
  let complexity = 1
  
  // Base complexity
  if (params.joins && params.joins.length > 0) {
    complexity += params.joins.length * 2
  }
  
  if (params.groupBy && params.groupBy.length > 0) {
    complexity += 2
  }
  
  if (params.aggregations && Object.keys(params.aggregations).length > 0) {
    complexity += 1
  }
  
  if (params.filters && Object.keys(params.filters).length > 3) {
    complexity += 1
  }
  
  return Math.min(complexity, 10) // Cap at 10
}

/**
 * Generate common analytical queries
 */
export const generateAnalyticalQueries = {
  // Get record count
  count: (tableName, filters = {}, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: ['COUNT(*) as total_count'],
      filters,
      dbType
    })
  },
  
  // Get distinct values
  distinct: (tableName, column, filters = {}, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: [`DISTINCT ${column}`],
      filters,
      dbType
    })
  },
  
  // Get summary statistics
  summary: (tableName, numericColumn, filters = {}, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: [
        `COUNT(*) as total_records`,
        `MIN(${numericColumn}) as min_value`,
        `MAX(${numericColumn}) as max_value`,
        `AVG(${numericColumn}) as avg_value`,
        `SUM(${numericColumn}) as sum_value`
      ],
      filters,
      dbType
    })
  },
  
  // Get recent records
  recent: (tableName, limit = 10, dateColumn = 'created_at', dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: ['*'],
      sorting: { [dateColumn]: 'DESC' },
      pagination: { limit },
      dbType
    })
  },
  
  // Get records by date range
  byDateRange: (tableName, startDate, endDate, dateColumn = 'created_at', dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: ['*'],
      filters: {
        [dateColumn]: {
          operator: 'BETWEEN',
          value: [startDate, endDate]
        }
      },
      dbType
    })
  }
}

/**
 * Generate query for specific business scenarios
 */
export const generateBusinessQueries = {
  // Get active records
  getActive: (tableName, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      filters: { is_active: true },
      dbType
    })
  },
  
  // Get records by status
  getByStatus: (tableName, status, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      filters: { status },
      dbType
    })
  },
  
  // Get records created today
  getToday: (tableName, dateColumn = 'created_at', dbType = 'oracle') => {
    const today = new Date().toISOString().split('T')[0]
    return generateQuery({
      tableName,
      filters: {
        [dateColumn]: {
          operator: 'GTE',
          value: today
        }
      },
      dbType
    })
  },
  
  // Get top records by value
  getTopByValue: (tableName, valueColumn, limit = 10, dbType = 'oracle') => {
    return generateQuery({
      tableName,
      columns: ['*'],
      sorting: { [valueColumn]: 'DESC' },
      pagination: { limit },
      dbType
    })
  }
}

export default {
  generateQuery,
  generateAnalyticalQueries,
  generateBusinessQueries,
  COMMON_COLUMNS,
  DB_COLUMN_MAPPINGS
}



