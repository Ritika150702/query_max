"""
SQL Query Generator for GPT System
Generates dynamic SQL queries based on common database columns
Supports Oracle, MySQL, PostgreSQL, and SQL Server
Converted from Node.js to Python
"""

from typing import Dict, List, Any, Optional, Union
import re

# Common database columns that are typically available across most tables
COMMON_COLUMNS = {
    # Primary identifiers
    'ID': 'id',
    'UUID': 'uuid',
    'GUID': 'guid',
    
    # Timestamps
    'CREATED_AT': 'created_at',
    'UPDATED_AT': 'updated_at',
    'DELETED_AT': 'deleted_at',
    'CREATED_DATE': 'created_date',
    'UPDATED_DATE': 'updated_date',
    'MODIFIED_DATE': 'modified_date',
    
    # Status and flags
    'STATUS': 'status',
    'IS_ACTIVE': 'is_active',
    'IS_DELETED': 'is_deleted',
    'IS_ENABLED': 'is_enabled',
    'IS_VISIBLE': 'is_visible',
    
    # Names and descriptions
    'NAME': 'name',
    'TITLE': 'title',
    'DESCRIPTION': 'description',
    'FULL_NAME': 'full_name',
    'FIRST_NAME': 'first_name',
    'LAST_NAME': 'last_name',
    
    # Contact information
    'EMAIL': 'email',
    'PHONE': 'phone',
    'ADDRESS': 'address',
    'CITY': 'city',
    'STATE': 'state',
    'COUNTRY': 'country',
    'ZIP_CODE': 'zip_code',
    'POSTAL_CODE': 'postal_code',
    
    # Business fields
    'COMPANY': 'company',
    'DEPARTMENT': 'department',
    'POSITION': 'position',
    'ROLE': 'role',
    'TYPE': 'type',
    'CATEGORY': 'category',
    
    # Financial fields
    'AMOUNT': 'amount',
    'PRICE': 'price',
    'COST': 'cost',
    'VALUE': 'value',
    'SALARY': 'salary',
    'REVENUE': 'revenue',
    'PROFIT': 'profit',
    
    # Quantities and counts
    'QUANTITY': 'quantity',
    'COUNT': 'count',
    'TOTAL': 'total',
    'NUMBER': 'number',
    
    # Dates
    'DATE': 'date',
    'START_DATE': 'start_date',
    'END_DATE': 'end_date',
    'DUE_DATE': 'due_date',
    'EXPIRY_DATE': 'expiry_date',
    
    # User tracking
    'CREATED_BY': 'created_by',
    'UPDATED_BY': 'updated_by',
    'USER_ID': 'user_id',
    'OWNER_ID': 'owner_id',
    
    # Additional common fields
    'NOTES': 'notes',
    'COMMENTS': 'comments',
    'TAGS': 'tags',
    'PRIORITY': 'priority',
    'LEVEL': 'level',
    'RANK': 'rank',
    'ORDER': 'order',
    'SORT_ORDER': 'sort_order'
}

# Database-specific column mappings
DB_COLUMN_MAPPINGS = {
    'oracle': {
        'CREATED_AT': 'CREATED_AT',
        'UPDATED_AT': 'UPDATED_AT',
        'IS_ACTIVE': 'IS_ACTIVE',
        'IS_DELETED': 'IS_DELETED'
    },
    'mysql': {
        'CREATED_AT': 'created_at',
        'UPDATED_AT': 'updated_at',
        'IS_ACTIVE': 'is_active',
        'IS_DELETED': 'is_deleted'
    },
    'postgresql': {
        'CREATED_AT': 'created_at',
        'UPDATED_AT': 'updated_at',
        'IS_ACTIVE': 'is_active',
        'IS_DELETED': 'is_deleted'
    },
    'sqlserver': {
        'CREATED_AT': 'CreatedAt',
        'UPDATED_AT': 'UpdatedAt',
        'IS_ACTIVE': 'IsActive',
        'IS_DELETED': 'IsDeleted'
    }
}

class SQLQueryGenerator:
    """SQL Query Generator class"""
    
    def __init__(self):
        self.common_columns = COMMON_COLUMNS
        self.db_mappings = DB_COLUMN_MAPPINGS
    
    def generate_query(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate SQL query based on parameters
        
        Args:
            params: Dictionary containing query parameters
                - tableName: Name of the table
                - columns: Array of columns to select
                - filters: Filter conditions
                - sorting: Sorting options
                - pagination: Pagination options
                - dbType: Database type (oracle, mysql, postgresql, sqlserver)
                - joins: List of join configurations
                - groupBy: List of columns for GROUP BY
                - having: HAVING conditions
        
        Returns:
            Dictionary containing generated query and metadata
        """
        try:
            table_name = params.get('tableName')
            columns = params.get('columns', ['*'])
            filters = params.get('filters', {})
            sorting = params.get('sorting', {})
            pagination = params.get('pagination', {})
            db_type = params.get('dbType', 'oracle')
            joins = params.get('joins', [])
            group_by = params.get('groupBy', [])
            having = params.get('having', {})
            
            # Validate table name
            if not table_name or not isinstance(table_name, str):
                raise ValueError('Table name is required and must be a string')
            
            # Sanitize table name
            sanitized_table_name = self._sanitize_identifier(table_name)
            
            # Build query clauses
            select_clause = self._build_select_clause(columns, db_type)
            from_clause = self._build_from_clause(sanitized_table_name, joins, db_type)
            where_clause = self._build_where_clause(filters, db_type)
            group_by_clause = self._build_group_by_clause(group_by, db_type)
            having_clause = self._build_having_clause(having, db_type)
            order_by_clause = self._build_order_by_clause(sorting, db_type)
            pagination_clause = self._build_pagination_clause(pagination, db_type)
            
            # Combine all clauses
            query_parts = [
                select_clause,
                from_clause,
                where_clause,
                group_by_clause,
                having_clause,
                order_by_clause,
                pagination_clause
            ]
            
            query = '\n'.join([part for part in query_parts if part.strip()])
            
            return {
                'query': query.strip(),
                'metadata': {
                    'tableName': sanitized_table_name,
                    'columns': columns,
                    'filters': filters,
                    'sorting': sorting,
                    'pagination': pagination,
                    'dbType': db_type,
                    'estimatedComplexity': self._calculate_query_complexity(params)
                }
            }
            
        except Exception as e:
            raise Exception(f"Query generation failed: {str(e)}")
    
    def _build_select_clause(self, columns: List[str], db_type: str) -> str:
        """Build SELECT clause"""
        if not columns or len(columns) == 0:
            return 'SELECT *'
        
        if '*' in columns:
            return 'SELECT *'
        
        # Map common columns to database-specific names
        mapped_columns = []
        for col in columns:
            mapped = self._map_column_name(col, db_type)
            sanitized = self._sanitize_identifier(mapped)
            mapped_columns.append(sanitized)
        
        return f"SELECT {', '.join(mapped_columns)}"
    
    def _build_from_clause(self, table_name: str, joins: List[Dict], db_type: str) -> str:
        """Build FROM clause with optional joins"""
        from_clause = f"FROM {self._sanitize_identifier(table_name)}"
        
        if joins:
            for join in joins:
                join_type = join.get('type', 'INNER').upper()
                join_table = self._sanitize_identifier(join['table'])
                join_condition = self._build_join_condition(join['condition'], db_type)
                from_clause += f"\n{join_type} JOIN {join_table} ON {join_condition}"
        
        return from_clause
    
    def _build_where_clause(self, filters: Dict[str, Any], db_type: str) -> str:
        """Build WHERE clause"""
        if not filters:
            return ''
        
        conditions = []
        param_index = 1
        
        for column, value in filters.items():
            mapped_column = self._map_column_name(column, db_type)
            sanitized_column = self._sanitize_identifier(mapped_column)
            
            if value is None:
                conditions.append(f"{sanitized_column} IS NULL")
            elif isinstance(value, list):
                # Handle IN clause
                placeholders = ', '.join([f":param{i}" for i in range(param_index, param_index + len(value))])
                conditions.append(f"{sanitized_column} IN ({placeholders})")
                param_index += len(value)
            elif isinstance(value, dict) and 'operator' in value:
                # Handle custom operators
                operator = value['operator'].upper()
                val = value['value']
                
                if operator == 'LIKE':
                    conditions.append(f"{sanitized_column} LIKE :param{param_index}")
                elif operator == 'BETWEEN':
                    conditions.append(f"{sanitized_column} BETWEEN :param{param_index} AND :param{param_index + 1}")
                    param_index += 1
                elif operator in ['GT', 'GREATER_THAN']:
                    conditions.append(f"{sanitized_column} > :param{param_index}")
                elif operator in ['LT', 'LESS_THAN']:
                    conditions.append(f"{sanitized_column} < :param{param_index}")
                elif operator in ['GTE', 'GREATER_THAN_OR_EQUAL']:
                    conditions.append(f"{sanitized_column} >= :param{param_index}")
                elif operator in ['LTE', 'LESS_THAN_OR_EQUAL']:
                    conditions.append(f"{sanitized_column} <= :param{param_index}")
                else:
                    conditions.append(f"{sanitized_column} = :param{param_index}")
                
                param_index += 1
            else:
                # Handle simple equality
                conditions.append(f"{sanitized_column} = :param{param_index}")
                param_index += 1
        
        return f"WHERE {' AND '.join(conditions)}" if conditions else ''
    
    def _build_group_by_clause(self, group_by: List[str], db_type: str) -> str:
        """Build GROUP BY clause"""
        if not group_by:
            return ''
        
        mapped_columns = []
        for col in group_by:
            mapped = self._map_column_name(col, db_type)
            sanitized = self._sanitize_identifier(mapped)
            mapped_columns.append(sanitized)
        
        return f"GROUP BY {', '.join(mapped_columns)}"
    
    def _build_having_clause(self, having: Dict[str, Any], db_type: str) -> str:
        """Build HAVING clause"""
        if not having:
            return ''
        
        # Similar to WHERE clause but for aggregated data
        where_clause = self._build_where_clause(having, db_type)
        return where_clause.replace('WHERE', 'HAVING') if where_clause else ''
    
    def _build_order_by_clause(self, sorting: Dict[str, str], db_type: str) -> str:
        """Build ORDER BY clause"""
        if not sorting:
            return ''
        
        order_clauses = []
        for column, direction in sorting.items():
            mapped_column = self._map_column_name(column, db_type)
            sanitized_column = self._sanitize_identifier(mapped_column)
            sort_direction = 'DESC' if direction and direction.upper() == 'DESC' else 'ASC'
            order_clauses.append(f"{sanitized_column} {sort_direction}")
        
        return f"ORDER BY {', '.join(order_clauses)}"
    
    def _build_pagination_clause(self, pagination: Dict[str, int], db_type: str) -> str:
        """Build pagination clause"""
        if not pagination or (not pagination.get('limit') and not pagination.get('offset')):
            return ''
        
        limit = pagination.get('limit')
        offset = pagination.get('offset', 0)
        
        if db_type.lower() == 'oracle':
            # Oracle 12c+ syntax
            if limit:
                return f"FETCH FIRST {limit} ROWS ONLY"
        elif db_type.lower() in ['mysql', 'postgresql']:
            clause_parts = []
            if limit:
                clause_parts.append(f"LIMIT {limit}")
            if offset:
                clause_parts.append(f"OFFSET {offset}")
            return ' '.join(clause_parts)
        elif db_type.lower() == 'sqlserver':
            # SQL Server 2012+ syntax
            if limit:
                return f"OFFSET {offset} ROWS FETCH NEXT {limit} ROWS ONLY"
        
        return ''
    
    def _build_join_condition(self, condition: Union[str, Dict], db_type: str) -> str:
        """Build JOIN condition"""
        if isinstance(condition, str):
            return condition
        
        if isinstance(condition, dict) and 'left' in condition and 'right' in condition:
            left_column = self._sanitize_identifier(self._map_column_name(condition['left'], db_type))
            right_column = self._sanitize_identifier(self._map_column_name(condition['right'], db_type))
            return f"{left_column} = {right_column}"
        
        raise ValueError('Invalid JOIN condition format')
    
    def _map_column_name(self, column: str, db_type: str) -> str:
        """Map column names to database-specific format"""
        mapping = self.db_mappings.get(db_type.lower(), {})
        return mapping.get(column.upper(), column)
    
    def _sanitize_identifier(self, identifier: str) -> str:
        """Sanitize identifier to prevent SQL injection"""
        if not identifier or not isinstance(identifier, str):
            raise ValueError('Invalid identifier')
        
        # Remove any potentially dangerous characters
        sanitized = re.sub(r'[^a-zA-Z0-9_$]', '', identifier)
        
        if len(sanitized) == 0:
            raise ValueError('Invalid identifier after sanitization')
        
        return sanitized
    
    def _calculate_query_complexity(self, params: Dict[str, Any]) -> int:
        """Calculate query complexity score"""
        complexity = 1
        
        # Base complexity
        if params.get('joins') and len(params['joins']) > 0:
            complexity += len(params['joins']) * 2
        
        if params.get('groupBy') and len(params['groupBy']) > 0:
            complexity += 2
        
        if params.get('aggregations') and len(params['aggregations']) > 0:
            complexity += 1
        
        if params.get('filters') and len(params['filters']) > 3:
            complexity += 1
        
        return min(complexity, 10)  # Cap at 10

# Analytical queries generator
class AnalyticalQueries:
    """Generate common analytical queries"""
    
    def __init__(self, generator: SQLQueryGenerator):
        self.generator = generator
    
    def count(self, table_name: str, filters: Dict[str, Any] = None, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get record count"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': ['COUNT(*) as total_count'],
            'filters': filters or {},
            'dbType': db_type
        })
    
    def distinct(self, table_name: str, column: str, filters: Dict[str, Any] = None, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get distinct values"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': [f'DISTINCT {column}'],
            'filters': filters or {},
            'dbType': db_type
        })
    
    def summary(self, table_name: str, numeric_column: str, filters: Dict[str, Any] = None, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get summary statistics"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': [
                'COUNT(*) as total_records',
                f'MIN({numeric_column}) as min_value',
                f'MAX({numeric_column}) as max_value',
                f'AVG({numeric_column}) as avg_value',
                f'SUM({numeric_column}) as sum_value'
            ],
            'filters': filters or {},
            'dbType': db_type
        })
    
    def recent(self, table_name: str, limit: int = 10, date_column: str = 'created_at', db_type: str = 'oracle') -> Dict[str, Any]:
        """Get recent records"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': ['*'],
            'sorting': {date_column: 'DESC'},
            'pagination': {'limit': limit},
            'dbType': db_type
        })
    
    def by_date_range(self, table_name: str, start_date: str, end_date: str, date_column: str = 'created_at', db_type: str = 'oracle') -> Dict[str, Any]:
        """Get records by date range"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': ['*'],
            'filters': {
                date_column: {
                    'operator': 'BETWEEN',
                    'value': [start_date, end_date]
                }
            },
            'dbType': db_type
        })

# Business queries generator
class BusinessQueries:
    """Generate business-specific queries"""
    
    def __init__(self, generator: SQLQueryGenerator):
        self.generator = generator
    
    def get_active(self, table_name: str, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get active records"""
        return self.generator.generate_query({
            'tableName': table_name,
            'filters': {'is_active': True},
            'dbType': db_type
        })
    
    def get_by_status(self, table_name: str, status: str, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get records by status"""
        return self.generator.generate_query({
            'tableName': table_name,
            'filters': {'status': status},
            'dbType': db_type
        })
    
    def get_today(self, table_name: str, date_column: str = 'created_at', db_type: str = 'oracle') -> Dict[str, Any]:
        """Get records created today"""
        from datetime import datetime
        today = datetime.now().strftime('%Y-%m-%d')
        return self.generator.generate_query({
            'tableName': table_name,
            'filters': {
                date_column: {
                    'operator': 'GTE',
                    'value': today
                }
            },
            'dbType': db_type
        })
    
    def get_top_by_value(self, table_name: str, value_column: str, limit: int = 10, db_type: str = 'oracle') -> Dict[str, Any]:
        """Get top records by value"""
        return self.generator.generate_query({
            'tableName': table_name,
            'columns': ['*'],
            'sorting': {value_column: 'DESC'},
            'pagination': {'limit': limit},
            'dbType': db_type
        })

# Initialize generators
query_generator = SQLQueryGenerator()
analytical_queries = AnalyticalQueries(query_generator)
business_queries = BusinessQueries(query_generator)

# Export functions for backward compatibility
def generate_query(params: Dict[str, Any]) -> Dict[str, Any]:
    """Generate SQL query"""
    return query_generator.generate_query(params)

def generate_analytical_queries():
    """Get analytical queries generator"""
    return analytical_queries

def generate_business_queries():
    """Get business queries generator"""
    return business_queries

