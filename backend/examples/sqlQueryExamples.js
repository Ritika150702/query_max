/**
 * SQL Query System Usage Examples
 * 
 * This file contains practical examples of how to use the SQL Query Generator
 * for common database operations with different table names and column combinations.
 */

import { 
  generateQuery, 
  generateAnalyticalQueries, 
  generateBusinessQueries 
} from '../services/sqlQueryGenerator.js'

// Example 1: Basic User Query
console.log('=== Example 1: Basic User Query ===')
const userQuery = generateQuery({
  tableName: 'users',
  columns: ['id', 'name', 'email', 'created_at', 'is_active'],
  filters: {
    is_active: true,
    created_at: {
      operator: 'GTE',
      value: '2024-01-01'
    }
  },
  sorting: { created_at: 'DESC' },
  pagination: { limit: 20 },
  dbType: 'oracle'
})

console.log('Query:', userQuery.query)
console.log('Metadata:', userQuery.metadata)
console.log('')

// Example 2: Product Analysis Query
console.log('=== Example 2: Product Analysis Query ===')
const productQuery = generateQuery({
  tableName: 'products',
  columns: ['id', 'name', 'price', 'category', 'stock_quantity'],
  filters: {
    price: {
      operator: 'BETWEEN',
      value: [100, 1000]
    },
    stock_quantity: {
      operator: 'GT',
      value: 0
    }
  },
  sorting: { price: 'ASC' },
  pagination: { limit: 50 },
  dbType: 'mysql'
})

console.log('Query:', productQuery.query)
console.log('Metadata:', productQuery.metadata)
console.log('')

// Example 3: Order Summary with Joins
console.log('=== Example 3: Order Summary with Joins ===')
const orderQuery = generateQuery({
  tableName: 'orders',
  columns: ['o.id', 'o.order_date', 'o.total_amount', 'c.name as customer_name'],
  filters: {
    'o.status': 'completed',
    'o.order_date': {
      operator: 'GTE',
      value: '2024-01-01'
    }
  },
  joins: [
    {
      type: 'INNER',
      table: 'customers',
      condition: { left: 'o.customer_id', right: 'c.id' }
    }
  ],
  sorting: { 'o.order_date': 'DESC' },
  pagination: { limit: 100 },
  dbType: 'postgresql'
})

console.log('Query:', orderQuery.query)
console.log('Metadata:', orderQuery.metadata)
console.log('')

// Example 4: Analytical Queries
console.log('=== Example 4: Analytical Queries ===')

// Count query
const countQuery = generateAnalyticalQueries.count('orders', { status: 'completed' }, 'oracle')
console.log('Count Query:', countQuery.query)

// Summary query
const summaryQuery = generateAnalyticalQueries.summary('products', 'price', {}, 'oracle')
console.log('Summary Query:', summaryQuery.query)

// Recent records
const recentQuery = generateAnalyticalQueries.recent('activities', 10, 'created_at', 'oracle')
console.log('Recent Query:', recentQuery.query)

// Date range query
const dateRangeQuery = generateAnalyticalQueries.byDateRange(
  'sales', 
  '2024-01-01', 
  '2024-12-31', 
  'sale_date', 
  'oracle'
)
console.log('Date Range Query:', dateRangeQuery.query)
console.log('')

// Example 5: Business Queries
console.log('=== Example 5: Business Queries ===')

// Active records
const activeQuery = generateBusinessQueries.getActive('customers', 'oracle')
console.log('Active Query:', activeQuery.query)

// Records by status
const statusQuery = generateBusinessQueries.getByStatus('orders', 'pending', 'oracle')
console.log('Status Query:', statusQuery.query)

// Today's records
const todayQuery = generateBusinessQueries.getToday('activities', 'created_at', 'oracle')
console.log('Today Query:', todayQuery.query)

// Top records by value
const topQuery = generateBusinessQueries.getTopByValue('products', 'sales_count', 10, 'oracle')
console.log('Top Query:', topQuery.query)
console.log('')

// Example 6: Complex Filtering
console.log('=== Example 6: Complex Filtering ===')
const complexQuery = generateQuery({
  tableName: 'employees',
  columns: ['id', 'name', 'department', 'salary', 'hire_date'],
  filters: {
    department: ['IT', 'Engineering', 'Data Science'],
    salary: {
      operator: 'GTE',
      value: 50000
    },
    hire_date: {
      operator: 'BETWEEN',
      value: ['2020-01-01', '2024-12-31']
    },
    name: {
      operator: 'LIKE',
      value: '%John%'
    }
  },
  sorting: { salary: 'DESC', name: 'ASC' },
  pagination: { limit: 25, offset: 0 },
  dbType: 'sqlserver'
})

console.log('Complex Query:', complexQuery.query)
console.log('Metadata:', complexQuery.metadata)
console.log('')

// Example 7: Group By and Aggregations
console.log('=== Example 7: Group By and Aggregations ===')
const groupByQuery = generateQuery({
  tableName: 'sales',
  columns: [
    'department',
    'COUNT(*) as total_sales',
    'SUM(amount) as total_revenue',
    'AVG(amount) as avg_sale_amount',
    'MAX(amount) as max_sale',
    'MIN(amount) as min_sale'
  ],
  filters: {
    sale_date: {
      operator: 'GTE',
      value: '2024-01-01'
    }
  },
  groupBy: ['department'],
  having: {
    'SUM(amount)': {
      operator: 'GT',
      value: 10000
    }
  },
  sorting: { 'SUM(amount)': 'DESC' },
  dbType: 'oracle'
})

console.log('Group By Query:', groupByQuery.query)
console.log('Metadata:', groupByQuery.metadata)
console.log('')

// Example 8: Different Database Types
console.log('=== Example 8: Different Database Types ===')

const databases = ['oracle', 'mysql', 'postgresql', 'sqlserver']
const baseQuery = {
  tableName: 'users',
  columns: ['id', 'name', 'email'],
  filters: { is_active: true },
  sorting: { name: 'ASC' },
  pagination: { limit: 10 }
}

databases.forEach(dbType => {
  const query = generateQuery({ ...baseQuery, dbType })
  console.log(`${dbType.toUpperCase()} Query:`, query.query)
})
console.log('')

// Example 9: Error Handling
console.log('=== Example 9: Error Handling ===')
try {
  // This should throw an error due to invalid table name
  const invalidQuery = generateQuery({
    tableName: '', // Empty table name
    columns: ['id', 'name'],
    dbType: 'oracle'
  })
} catch (error) {
  console.log('Expected error caught:', error.message)
}

try {
  // This should throw an error due to invalid column name
  const invalidColumnQuery = generateQuery({
    tableName: 'users',
    columns: ['id', 'invalid_column!@#'],
    dbType: 'oracle'
  })
} catch (error) {
  console.log('Expected error caught:', error.message)
}
console.log('')

// Example 10: Real-world Use Cases
console.log('=== Example 10: Real-world Use Cases ===')

// E-commerce: Get top-selling products
const topProductsQuery = generateQuery({
  tableName: 'products',
  columns: ['id', 'name', 'price', 'sales_count', 'rating'],
  filters: {
    is_active: true,
    sales_count: {
      operator: 'GT',
      value: 0
    }
  },
  sorting: { sales_count: 'DESC' },
  pagination: { limit: 20 },
  dbType: 'mysql'
})
console.log('Top Products Query:', topProductsQuery.query)

// CRM: Get customer activity summary
const customerActivityQuery = generateQuery({
  tableName: 'customer_activities',
  columns: ['customer_id', 'activity_type', 'created_at', 'notes'],
  filters: {
    created_at: {
      operator: 'GTE',
      value: '2024-01-01'
    },
    activity_type: ['call', 'email', 'meeting']
  },
  sorting: { created_at: 'DESC' },
  pagination: { limit: 50 },
  dbType: 'postgresql'
})
console.log('Customer Activity Query:', customerActivityQuery.query)

// Analytics: Monthly revenue report
const revenueQuery = generateQuery({
  tableName: 'orders',
  columns: [
    'EXTRACT(YEAR FROM order_date) as year',
    'EXTRACT(MONTH FROM order_date) as month',
    'COUNT(*) as order_count',
    'SUM(total_amount) as total_revenue',
    'AVG(total_amount) as avg_order_value'
  ],
  filters: {
    status: 'completed',
    order_date: {
      operator: 'GTE',
      value: '2023-01-01'
    }
  },
  groupBy: ['EXTRACT(YEAR FROM order_date)', 'EXTRACT(MONTH FROM order_date)'],
  sorting: { 'EXTRACT(YEAR FROM order_date)': 'DESC', 'EXTRACT(MONTH FROM order_date)': 'DESC' },
  dbType: 'oracle'
})
console.log('Revenue Report Query:', revenueQuery.query)

console.log('=== All Examples Completed ===')



