"""
Validation middleware using Pydantic models
Converted from Joi validation to Pydantic for better type safety
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any, List, Union
import re
from fastapi import HTTPException

class SQLQueryRequest(BaseModel):
    """SQL query request model"""
    query: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="SQL query to execute"
    )
    description: Optional[str] = Field(
        None,
        max_length=500,
        description="Optional description of the query"
    )
    
    @validator('query')
    def validate_query(cls, v):
        """Validate SQL query for security"""
        if not v or not v.strip():
            raise ValueError('SQL query cannot be empty')
        
        query_lower = v.lower().strip()
        
        # Check for potentially dangerous operations
        dangerous_patterns = [
            r'drop\s+table',
            r'truncate\s+table',
            r'delete\s+from',
            r'update\s+.*\s+set',
            r'insert\s+into',
            r'create\s+table',
            r'alter\s+table',
            r'grant\s+',
            r'revoke\s+',
            r'exec\s+',
            r'execute\s+',
            r'sp_',
            r'xp_'
        ]
        
        for pattern in dangerous_patterns:
            if re.search(pattern, query_lower):
                raise ValueError(f'Query contains potentially dangerous operation: {pattern}')
        
        # Only allow SELECT statements for now
        if not query_lower.startswith('select'):
            raise ValueError('Only SELECT queries are currently allowed for security reasons')
        
        return v

class QueryGenerationRequest(BaseModel):
    """Query generation request model"""
    tableName: str = Field(..., description="Name of the table")
    columns: Optional[List[str]] = Field(default=['*'], description="Columns to select")
    filters: Optional[Dict[str, Any]] = Field(default={}, description="Filter conditions")
    sorting: Optional[Dict[str, str]] = Field(default={}, description="Sorting options")
    pagination: Optional[Dict[str, int]] = Field(default={}, description="Pagination options")
    dbType: Optional[str] = Field(default='oracle', description="Database type")
    joins: Optional[List[Dict[str, Any]]] = Field(default=[], description="Join configurations")
    groupBy: Optional[List[str]] = Field(default=[], description="Columns for GROUP BY")
    having: Optional[Dict[str, Any]] = Field(default={}, description="HAVING conditions")
    
    @validator('tableName')
    def validate_table_name(cls, v):
        """Validate table name"""
        if not v or not v.strip():
            raise ValueError('Table name is required')
        
        # Check for valid table name format
        if not re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*$', v):
            raise ValueError('Invalid table name format')
        
        return v.strip()
    
    @validator('dbType')
    def validate_db_type(cls, v):
        """Validate database type"""
        valid_types = ['oracle', 'mysql', 'postgresql', 'sqlserver']
        if v.lower() not in valid_types:
            raise ValueError(f'Database type must be one of: {", ".join(valid_types)}')
        return v.lower()

class AnalyticalQueryRequest(BaseModel):
    """Analytical query request model"""
    type: str = Field(..., description="Type of analytical query")
    tableName: str = Field(..., description="Name of the table")
    column: Optional[str] = Field(None, description="Column for the query")
    filters: Optional[Dict[str, Any]] = Field(default={}, description="Filter conditions")
    dbType: Optional[str] = Field(default='oracle', description="Database type")
    limit: Optional[int] = Field(default=10, ge=1, le=1000, description="Limit for results")
    startDate: Optional[str] = Field(None, description="Start date for date range queries")
    endDate: Optional[str] = Field(None, description="End date for date range queries")
    dateColumn: Optional[str] = Field(default='created_at', description="Date column name")
    
    @validator('type')
    def validate_query_type(cls, v):
        """Validate analytical query type"""
        valid_types = ['count', 'distinct', 'summary', 'recent', 'dateRange']
        if v not in valid_types:
            raise ValueError(f'Query type must be one of: {", ".join(valid_types)}')
        return v
    
    @validator('column')
    def validate_column_required(cls, v, values):
        """Validate column is required for certain query types"""
        query_type = values.get('type')
        if query_type in ['distinct', 'summary'] and not v:
            raise ValueError(f'Column is required for {query_type} query')
        return v
    
    @validator('startDate', 'endDate')
    def validate_date_range(cls, v, values):
        """Validate date range for dateRange queries"""
        query_type = values.get('type')
        if query_type == 'dateRange':
            if not v:
                raise ValueError('Start date and end date are required for date range query')
        return v

class BusinessQueryRequest(BaseModel):
    """Business query request model"""
    type: str = Field(..., description="Type of business query")
    tableName: str = Field(..., description="Name of the table")
    status: Optional[str] = Field(None, description="Status for status queries")
    valueColumn: Optional[str] = Field(None, description="Value column for top queries")
    limit: Optional[int] = Field(default=10, ge=1, le=1000, description="Limit for results")
    dbType: Optional[str] = Field(default='oracle', description="Database type")
    dateColumn: Optional[str] = Field(default='created_at', description="Date column name")
    
    @validator('type')
    def validate_query_type(cls, v):
        """Validate business query type"""
        valid_types = ['active', 'byStatus', 'today', 'topByValue']
        if v not in valid_types:
            raise ValueError(f'Query type must be one of: {", ".join(valid_types)}')
        return v
    
    @validator('status')
    def validate_status_required(cls, v, values):
        """Validate status is required for byStatus queries"""
        query_type = values.get('type')
        if query_type == 'byStatus' and not v:
            raise ValueError('Status is required for status query')
        return v
    
    @validator('valueColumn')
    def validate_value_column_required(cls, v, values):
        """Validate value column is required for topByValue queries"""
        query_type = values.get('type')
        if query_type == 'topByValue' and not v:
            raise ValueError('Value column is required for top by value query')
        return v

class GeneratedQueryRequest(BaseModel):
    """Generated query execution request model"""
    query: str = Field(..., description="Generated SQL query to execute")
    description: Optional[str] = Field(None, description="Description of the query")
    dbType: Optional[str] = Field(default='oracle', description="Database type")
    
    @validator('query')
    def validate_query(cls, v):
        """Validate generated query"""
        if not v or not v.strip():
            raise ValueError('Query cannot be empty')
        return v.strip()

class ErrorResponse(BaseModel):
    """Error response model"""
    success: bool = Field(default=False)
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Error message")
    details: Optional[List[Dict[str, Any]]] = Field(None, description="Error details")
    timestamp: str = Field(..., description="Error timestamp")

class SuccessResponse(BaseModel):
    """Success response model"""
    success: bool = Field(default=True)
    message: str = Field(..., description="Success message")
    data: Optional[Dict[str, Any]] = Field(None, description="Response data")
    timestamp: str = Field(..., description="Response timestamp")

def validate_sql_query(request_data: Dict[str, Any]) -> SQLQueryRequest:
    """Validate SQL query request"""
    try:
        return SQLQueryRequest(**request_data)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Validation failed",
                "message": "Invalid request data",
                "details": str(e),
                "timestamp": "2024-01-01T00:00:00Z"  # Will be replaced with actual timestamp
            }
        )

def validate_query_generation(request_data: Dict[str, Any]) -> QueryGenerationRequest:
    """Validate query generation request"""
    try:
        return QueryGenerationRequest(**request_data)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Validation failed",
                "message": "Invalid request data",
                "details": str(e),
                "timestamp": "2024-01-01T00:00:00Z"  # Will be replaced with actual timestamp
            }
        )

def validate_analytical_query(request_data: Dict[str, Any]) -> AnalyticalQueryRequest:
    """Validate analytical query request"""
    try:
        return AnalyticalQueryRequest(**request_data)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Validation failed",
                "message": "Invalid request data",
                "details": str(e),
                "timestamp": "2024-01-01T00:00:00Z"  # Will be replaced with actual timestamp
            }
        )

def validate_business_query(request_data: Dict[str, Any]) -> BusinessQueryRequest:
    """Validate business query request"""
    try:
        return BusinessQueryRequest(**request_data)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Validation failed",
                "message": "Invalid request data",
                "details": str(e),
                "timestamp": "2024-01-01T00:00:00Z"  # Will be replaced with actual timestamp
            }
        )

def validate_generated_query(request_data: Dict[str, Any]) -> GeneratedQueryRequest:
    """Validate generated query request"""
    try:
        return GeneratedQueryRequest(**request_data)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Validation failed",
                "message": "Invalid request data",
                "details": str(e),
                "timestamp": "2024-01-01T00:00:00Z"  # Will be replaced with actual timestamp
            }
        )

