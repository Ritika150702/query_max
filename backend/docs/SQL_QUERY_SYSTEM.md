# SQL Query System Documentation

## Overview

The SQL Query System is a comprehensive solution for generating dynamic SQL queries based on common database columns. It supports multiple database types (Oracle, MySQL, PostgreSQL, SQL Server) and provides a flexible API for creating complex queries without writing raw SQL.

## Features

- **Dynamic Query Generation**: Generate SQL queries based on table names and column specifications
- **Multi-Database Support**: Works with Oracle, MySQL, PostgreSQL, and SQL Server
- **Common Column Mapping**: Pre-defined mappings for common database columns
- **Analytical Queries**: Built-in support for count, distinct, summary, and date range queries
- **Business Queries**: Common business logic queries (active records, status-based, etc.)
- **Security**: SQL injection prevention and query validation
- **Flexible Filtering**: Support for complex filter conditions and operators

## Common Columns

The system recognizes these common database columns across all tables:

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

## API Endpoints

### 1. Generate Dynamic Query

**POST** `/api/sql/generate`

Generate a custom SQL query based on parameters.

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
  "dbType": "oracle"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SQL query generated successfully",
  "data": {
    "query": "SELECT id, name, email, created_at FROM users WHERE is_active = :param1 AND created_at >= :param2 ORDER BY created_at DESC FETCH FIRST 10 ROWS ONLY",
    "metadata": {
      "tableName": "users",
      "columns": ["id", "name", "email", "created_at"],
      "filters": {...},
      "sorting": {...},
      "pagination": {...},
      "dbType": "oracle",
      "estimatedComplexity": 3
    }
  }
}
```

### 2. Generate Analytical Queries

**POST** `/api/sql/analytical`

Generate common analytical queries.

#### Count Query
```json
{
  "type": "count",
  "tableName": "orders",
  "filters": {
    "status": "completed"
  },
  "dbType": "oracle"
}
```

#### Distinct Query
```json
{
  "type": "distinct",
  "tableName": "users",
  "column": "department",
  "dbType": "oracle"
}
```

#### Summary Query
```json
{
  "type": "summary",
  "tableName": "products",
  "column": "price",
  "dbType": "oracle"
}
```

#### Recent Records Query
```json
{
  "type": "recent",
  "tableName": "orders",
  "limit": 20,
  "dateColumn": "created_at",
  "dbType": "oracle"
}
```

#### Date Range Query
```json
{
  "type": "dateRange",
  "tableName": "sales",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "dateColumn": "sale_date",
  "dbType": "oracle"
}
```

### 3. Generate Business Queries

**POST** `/api/sql/business`

Generate common business logic queries.

#### Active Records
```json
{
  "type": "active",
  "tableName": "customers",
  "dbType": "oracle"
}
```

#### Records by Status
```json
{
  "type": "byStatus",
  "tableName": "orders",
  "status": "pending",
  "dbType": "oracle"
}
```

#### Today's Records
```json
{
  "type": "today",
  "tableName": "activities",
  "dateColumn": "created_at",
  "dbType": "oracle"
}
```

#### Top Records by Value
```json
{
  "type": "topByValue",
  "tableName": "products",
  "valueColumn": "sales_count",
  "limit": 10,
  "dbType": "oracle"
}
```

### 4. Get Available Columns

**GET** `/api/sql/columns`

Retrieve the list of common columns and their categories.

**Response:**
```json
{
  "success": true,
  "message": "Common columns retrieved successfully",
  "data": {
    "columns": {
      "ID": "id",
      "CREATED_AT": "created_at",
      "NAME": "name",
      "EMAIL": "email",
      ...
    },
    "count": 45,
    "categories": {
      "identifiers": ["ID", "UUID", "GUID"],
      "timestamps": ["CREATED_AT", "UPDATED_AT", "DELETED_AT"],
      "status": ["STATUS", "IS_ACTIVE", "IS_DELETED"],
      ...
    }
  }
}
```

### 5. Execute Generated Query

**POST** `/api/sql/execute-generated`

Execute a generated SQL query (currently simulated).

```json
{
  "query": "SELECT * FROM users WHERE is_active = :param1",
  "description": "Get active users",
  "dbType": "oracle"
}
```

## Filter Operators

The system supports various filter operators:

- `=` : Equality (default)
- `LIKE` : Pattern matching
- `BETWEEN` : Range filtering
- `GT` / `GREATER_THAN` : Greater than
- `LT` / `LESS_THAN` : Less than
- `GTE` / `GREATER_THAN_OR_EQUAL` : Greater than or equal
- `LTE` / `LESS_THAN_OR_EQUAL` : Less than or equal

### Example Filter Usage

```json
{
  "filters": {
    "name": "John",                    // Simple equality
    "age": {                          // Greater than
      "operator": "GT",
      "value": 18
    },
    "email": {                        // Pattern matching
      "operator": "LIKE",
      "value": "%@company.com"
    },
    "created_at": {                   // Date range
      "operator": "BETWEEN",
      "value": ["2024-01-01", "2024-12-31"]
    },
    "status": ["active", "pending"]   // IN clause
  }
}
```

## Database-Specific Features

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

## Security Features

1. **SQL Injection Prevention**: All identifiers are sanitized
2. **Query Validation**: Only SELECT queries are allowed
3. **Parameter Binding**: Uses parameterized queries
4. **Input Sanitization**: Removes dangerous characters from identifiers

## Error Handling

The system provides comprehensive error handling:

- **Validation Errors**: Invalid input parameters
- **Generation Errors**: Query generation failures
- **Security Errors**: Blocked dangerous operations
- **Database Errors**: Connection and execution errors

## Usage Examples

### Example 1: Get Recent Active Users

```javascript
const response = await fetch('/api/sql/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tableName: 'users',
    columns: ['id', 'name', 'email', 'last_login'],
    filters: { is_active: true },
    sorting: { last_login: 'DESC' },
    pagination: { limit: 20 },
    dbType: 'oracle'
  })
})
```

### Example 2: Get Sales Summary by Month

```javascript
const response = await fetch('/api/sql/analytical', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'summary',
    tableName: 'sales',
    column: 'amount',
    filters: {
      created_at: {
        operator: 'GTE',
        value: '2024-01-01'
      }
    },
    dbType: 'oracle'
  })
})
```

### Example 3: Get Top Customers by Revenue

```javascript
const response = await fetch('/api/sql/business', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'topByValue',
    tableName: 'customers',
    valueColumn: 'total_revenue',
    limit: 10,
    dbType: 'oracle'
  })
})
```

## Configuration

The system can be configured through environment variables:

```env
# Database Configuration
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

## Best Practices

1. **Use Common Columns**: Leverage the predefined common columns for consistency
2. **Validate Input**: Always validate table names and column names
3. **Use Pagination**: Implement pagination for large result sets
4. **Handle Errors**: Implement proper error handling for all API calls
5. **Monitor Performance**: Use the complexity score to monitor query performance
6. **Security First**: Never bypass the security validations

## Troubleshooting

### Common Issues

1. **Invalid Table Name**: Ensure table names are properly sanitized
2. **Column Not Found**: Check if the column exists in the common columns list
3. **Query Too Complex**: Use the complexity score to optimize queries
4. **Database Connection**: Ensure database connection is properly configured

### Debug Mode

Enable debug logging by setting the log level to debug in your environment configuration.

## Support

For issues and questions regarding the SQL Query System, please refer to the API documentation or contact the development team.



