# SQL Query System for GPT

## Overview

This is a comprehensive SQL query generation system designed specifically for GPT applications. It provides a flexible, secure, and database-agnostic way to generate SQL queries based on common database columns and table structures.

## 🚀 Features

- **Dynamic Query Generation**: Generate SQL queries based on table names and column specifications
- **Multi-Database Support**: Works with Oracle, MySQL, PostgreSQL, and SQL Server
- **Common Column Mapping**: Pre-defined mappings for 45+ common database columns
- **Analytical Queries**: Built-in support for count, distinct, summary, and date range queries
- **Business Queries**: Common business logic queries (active records, status-based, etc.)
- **Security First**: SQL injection prevention and comprehensive query validation
- **Flexible Filtering**: Support for complex filter conditions and operators
- **Pagination Support**: Database-specific pagination implementation
- **Join Support**: Handle complex joins between tables
- **Group By & Aggregations**: Support for analytical queries with grouping

## 📁 File Structure

```
backend/
├── services/
│   ├── sqlQueryGenerator.js    # Core query generation logic
│   └── database.js             # Database connection handling
├── routes/
│   └── sql.js                  # API endpoints for SQL operations
├── middleware/
│   └── validation.js           # Query validation and security
├── examples/
│   └── sqlQueryExamples.js     # Usage examples
├── docs/
│   └── SQL_QUERY_SYSTEM.md     # Detailed documentation
└── README_SQL_SYSTEM.md        # This file
```

## 🛠️ Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install oracledb joi
   ```

2. **Environment Configuration**
   Create a `.env` file in the backend directory:
   ```env
   # Oracle Database Configuration
   ORACLE_USER=system
   ORACLE_PASSWORD=oracle
   ORACLE_HOST=localhost
   ORACLE_PORT=1521
   ORACLE_SERVICE_NAME=XE
   
   # Query Limits
   MAX_QUERY_LENGTH=10000
   MAX_RESULTS=1000
   QUERY_TIMEOUT=30000
   ```

3. **Start the Server**
   ```bash
   npm start
   ```

## 📚 API Endpoints

### 1. Generate Dynamic Query
**POST** `/api/sql/generate`

Generate a custom SQL query based on parameters.

**Request Body:**
```json
{
  "tableName": "users",
  "columns": ["id", "name", "email", "created_at"],
  "filters": {
    "is_active": true,
    "created_at": {
      "operator": "GTE",
      "value": "2024-01-01"
    }
  },
  "sorting": {
    "created_at": "DESC"
  },
  "pagination": {
    "limit": 10,
    "offset": 0
  },
  "dbType": "oracle",
  "joins": [
    {
      "type": "INNER",
      "table": "profiles",
      "condition": {
        "left": "users.id",
        "right": "profiles.user_id"
      }
    }
  ],
  "groupBy": ["department"],
  "having": {
    "COUNT(*)": {
      "operator": "GT",
      "value": 5
    }
  }
}
```

### 2. Generate Analytical Queries
**POST** `/api/sql/analytical`

Generate common analytical queries.

**Query Types:**
- `count`: Count records with optional filters
- `distinct`: Get distinct values from a column
- `summary`: Get summary statistics (min, max, avg, sum, count)
- `recent`: Get recent records with limit
- `dateRange`: Get records within a date range

### 3. Generate Business Queries
**POST** `/api/sql/business`

Generate common business logic queries.

**Query Types:**
- `active`: Get active records (is_active = true)
- `byStatus`: Get records by specific status
- `today`: Get records created today
- `topByValue`: Get top records by a value column

### 4. Get Available Columns
**GET** `/api/sql/columns`

Retrieve the list of common columns and their categories.

### 5. Execute Generated Query
**POST** `/api/sql/execute-generated`

Execute a generated SQL query (currently simulated).

## 🔧 Common Columns

The system recognizes these common database columns:

### Identifiers
- `ID`, `UUID`, `GUID`

### Timestamps
- `CREATED_AT`, `UPDATED_AT`, `DELETED_AT`
- `CREATED_DATE`, `UPDATED_DATE`, `MODIFIED_DATE`

### Status Fields
- `STATUS`, `IS_ACTIVE`, `IS_DELETED`, `IS_ENABLED`, `IS_VISIBLE`

### Names and Descriptions
- `NAME`, `TITLE`, `DESCRIPTION`, `FULL_NAME`, `FIRST_NAME`, `LAST_NAME`

### Contact Information
- `EMAIL`, `PHONE`, `ADDRESS`, `CITY`, `STATE`, `COUNTRY`, `ZIP_CODE`, `POSTAL_CODE`

### Business Fields
- `COMPANY`, `DEPARTMENT`, `POSITION`, `ROLE`, `TYPE`, `CATEGORY`

### Financial Fields
- `AMOUNT`, `PRICE`, `COST`, `VALUE`, `SALARY`, `REVENUE`, `PROFIT`

### Quantities
- `QUANTITY`, `COUNT`, `TOTAL`, `NUMBER`

### Dates
- `DATE`, `START_DATE`, `END_DATE`, `DUE_DATE`, `EXPIRY_DATE`

### User Tracking
- `CREATED_BY`, `UPDATED_BY`, `USER_ID`, `OWNER_ID`

### Additional Fields
- `NOTES`, `COMMENTS`, `TAGS`, `PRIORITY`, `LEVEL`, `RANK`, `ORDER`, `SORT_ORDER`

## 🔍 Filter Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `=` | Equality (default) | `name = 'John'` |
| `LIKE` | Pattern matching | `email LIKE '%@company.com'` |
| `BETWEEN` | Range filtering | `age BETWEEN 18 AND 65` |
| `GT` | Greater than | `salary > 50000` |
| `LT` | Less than | `price < 100` |
| `GTE` | Greater than or equal | `quantity >= 10` |
| `LTE` | Less than or equal | `score <= 100` |

## 🗄️ Database Support

### Oracle
- Uses `FETCH FIRST N ROWS ONLY` for pagination
- Column names are case-sensitive
- Supports Oracle-specific data types

### MySQL
- Uses `LIMIT` and `OFFSET` for pagination
- Case-insensitive column names
- Supports MySQL-specific functions

### PostgreSQL
- Uses `LIMIT` and `OFFSET` for pagination
- Case-sensitive column names
- Supports PostgreSQL-specific functions

### SQL Server
- Uses `OFFSET N ROWS FETCH NEXT M ROWS ONLY` for pagination
- Case-sensitive column names
- Supports SQL Server-specific functions

## 🛡️ Security Features

1. **SQL Injection Prevention**: All identifiers are sanitized
2. **Query Validation**: Only SELECT queries are allowed
3. **Parameter Binding**: Uses parameterized queries
4. **Input Sanitization**: Removes dangerous characters from identifiers
5. **Dangerous Operation Blocking**: Prevents DROP, DELETE, UPDATE, etc.

## 📖 Usage Examples

### Basic Query Generation
```javascript
import { generateQuery } from './services/sqlQueryGenerator.js'

const query = generateQuery({
  tableName: 'users',
  columns: ['id', 'name', 'email'],
  filters: { is_active: true },
  sorting: { name: 'ASC' },
  pagination: { limit: 10 },
  dbType: 'oracle'
})

console.log(query.query)
// Output: SELECT id, name, email FROM users WHERE is_active = :param1 ORDER BY name ASC FETCH FIRST 10 ROWS ONLY
```

### Analytical Queries
```javascript
import { generateAnalyticalQueries } from './services/sqlQueryGenerator.js'

// Count records
const countQuery = generateAnalyticalQueries.count('orders', { status: 'completed' }, 'oracle')

// Summary statistics
const summaryQuery = generateAnalyticalQueries.summary('products', 'price', {}, 'oracle')

// Recent records
const recentQuery = generateAnalyticalQueries.recent('activities', 10, 'created_at', 'oracle')
```

### Business Queries
```javascript
import { generateBusinessQueries } from './services/sqlQueryGenerator.js'

// Active records
const activeQuery = generateBusinessQueries.getActive('customers', 'oracle')

// Records by status
const statusQuery = generateBusinessQueries.getByStatus('orders', 'pending', 'oracle')

// Top records by value
const topQuery = generateBusinessQueries.getTopByValue('products', 'sales_count', 10, 'oracle')
```

## 🧪 Testing

Run the example file to test the system:

```bash
node backend/examples/sqlQueryExamples.js
```

This will generate various SQL queries and display the results.

## 🚨 Error Handling

The system provides comprehensive error handling:

- **Validation Errors**: Invalid input parameters
- **Generation Errors**: Query generation failures
- **Security Errors**: Blocked dangerous operations
- **Database Errors**: Connection and execution errors

## 📊 Performance Considerations

- **Query Complexity**: The system calculates a complexity score (1-10) for each query
- **Pagination**: Always use pagination for large result sets
- **Indexing**: Ensure proper database indexing for filtered columns
- **Connection Pooling**: Uses connection pooling for better performance

## 🔧 Configuration Options

```javascript
// Query generation options
const options = {
  tableName: 'users',           // Required: Table name
  columns: ['id', 'name'],      // Optional: Columns to select (default: ['*'])
  filters: {},                  // Optional: Filter conditions
  sorting: {},                  // Optional: Sort order
  pagination: {},               // Optional: Pagination settings
  dbType: 'oracle',             // Optional: Database type (default: 'oracle')
  joins: [],                    // Optional: Join specifications
  groupBy: [],                  // Optional: Group by columns
  having: {}                    // Optional: Having conditions
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the documentation in `backend/docs/SQL_QUERY_SYSTEM.md`
2. Review the examples in `backend/examples/sqlQueryExamples.js`
3. Check the API endpoints in `backend/routes/sql.js`

## 🔄 Version History

- **v1.0.0**: Initial release with basic query generation
- **v1.1.0**: Added analytical and business queries
- **v1.2.0**: Added multi-database support
- **v1.3.0**: Added join support and group by functionality
- **v1.4.0**: Enhanced security and validation

---

**Note**: This system is designed to work with common database schemas. For custom schemas, you may need to extend the common columns mapping or use custom column names directly.

