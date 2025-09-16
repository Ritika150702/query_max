"""
SQL routes for FastAPI
Converted from Express.js to FastAPI
"""

from fastapi import APIRouter, Depends, HTTPException, Request
from services.database import DatabaseService
from services.sql_query_generator import (
    generate_query, 
    generate_analytical_queries, 
    generate_business_queries,
    COMMON_COLUMNS
)
from middleware.validation import (
    SQLQueryRequest,
    QueryGenerationRequest,
    AnalyticalQueryRequest,
    BusinessQueryRequest,
    GeneratedQueryRequest
)
from typing import Dict, Any, List
import time
from datetime import datetime

router = APIRouter()

async def get_db_service() -> DatabaseService:
    """Dependency to get database service"""
    return DatabaseService()

def generate_mock_results(query: str) -> List[Dict[str, Any]]:
    """Generate mock results based on SQL query"""
    query_lower = query.lower()
    
    # Employee-related queries
    if 'employee' in query_lower or 'staff' in query_lower:
        return [
            {"EMPLOYEE_ID": 1, "NAME": "John Doe", "DEPARTMENT": "IT", "SALARY": 75000, "HIRE_DATE": "2023-01-15"},
            {"EMPLOYEE_ID": 2, "NAME": "Jane Smith", "DEPARTMENT": "HR", "SALARY": 65000, "HIRE_DATE": "2023-02-20"},
            {"EMPLOYEE_ID": 3, "NAME": "Mike Johnson", "DEPARTMENT": "Finance", "SALARY": 80000, "HIRE_DATE": "2023-03-10"},
            {"EMPLOYEE_ID": 4, "NAME": "Sarah Wilson", "DEPARTMENT": "IT", "SALARY": 72000, "HIRE_DATE": "2023-04-05"},
            {"EMPLOYEE_ID": 5, "NAME": "David Brown", "DEPARTMENT": "Marketing", "SALARY": 68000, "HIRE_DATE": "2023-05-12"}
        ]
    
    # Salary-related queries
    if 'salary' in query_lower or 'wage' in query_lower:
        return [
            {"DEPARTMENT": "IT", "AVG_SALARY": 73500, "MIN_SALARY": 72000, "MAX_SALARY": 75000, "EMPLOYEE_COUNT": 2},
            {"DEPARTMENT": "HR", "AVG_SALARY": 65000, "MIN_SALARY": 65000, "MAX_SALARY": 65000, "EMPLOYEE_COUNT": 1},
            {"DEPARTMENT": "Finance", "AVG_SALARY": 80000, "MIN_SALARY": 80000, "MAX_SALARY": 80000, "EMPLOYEE_COUNT": 1},
            {"DEPARTMENT": "Marketing", "AVG_SALARY": 68000, "MIN_SALARY": 68000, "MAX_SALARY": 68000, "EMPLOYEE_COUNT": 1}
        ]
    
    # Department queries
    if 'department' in query_lower or 'dept' in query_lower:
        return [
            {"DEPARTMENT_ID": 1, "DEPARTMENT_NAME": "Information Technology", "MANAGER": "John Doe", "EMPLOYEE_COUNT": 2},
            {"DEPARTMENT_ID": 2, "DEPARTMENT_NAME": "Human Resources", "MANAGER": "Jane Smith", "EMPLOYEE_COUNT": 1},
            {"DEPARTMENT_ID": 3, "DEPARTMENT_NAME": "Finance", "MANAGER": "Mike Johnson", "EMPLOYEE_COUNT": 1},
            {"DEPARTMENT_ID": 4, "DEPARTMENT_NAME": "Marketing", "MANAGER": "David Brown", "EMPLOYEE_COUNT": 1}
        ]
    
    # Count queries
    if 'count' in query_lower or 'total' in query_lower:
        return [{"TOTAL_COUNT": 5, "DESCRIPTION": "Total records found"}]
    
    # Default mock data
    return [
        {"ID": 1, "NAME": "Sample Record 1", "VALUE": 100, "CREATED_AT": "2024-01-15"},
        {"ID": 2, "NAME": "Sample Record 2", "VALUE": 200, "CREATED_AT": "2024-01-16"},
        {"ID": 3, "NAME": "Sample Record 3", "VALUE": 300, "CREATED_AT": "2024-01-17"}
    ]

@router.post("/execute", response_model=Dict[str, Any])
async def execute_sql_query(
    request: SQLQueryRequest,
    db_service: DatabaseService = Depends(get_db_service)
):
    """Execute SQL query endpoint"""
    try:
        print(f"🔍 Received SQL Query:")
        print(f"📝 Description: {request.description}")
        print(f"💾 Query: {request.query}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        # For now, just simulate query execution without database
        print("🔍 Database connection not configured - simulating query execution")
        print("📝 This is where your SQL query would be executed against Oracle database")
        print("💡 To enable real database execution, configure Oracle connection in .env file")
        
        # Simulate query execution time
        start_time = time.time()
        await asyncio.sleep(0.1)  # Simulate 100ms execution
        execution_time = (time.time() - start_time) * 1000
        
        # Generate mock results based on query type
        mock_results = generate_mock_results(request.query)
        
        print("✅ Query simulation completed")
        print(f"📊 Simulated result rows: {len(mock_results)}")
        print(f"⏱️ Simulated execution time: {execution_time:.2f}ms")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "Query simulated successfully (no database connection configured)",
            "data": {
                "query": request.query,
                "description": request.description,
                "result": mock_results,
                "meta": {
                    "rowCount": len(mock_results),
                    "executionTime": f"{execution_time:.2f}ms",
                    "timestamp": datetime.now().isoformat(),
                    "note": "This is simulated data - configure Oracle database for real results"
                }
            }
        }
        
    except Exception as e:
        print(f"❌ SQL Execution Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"📝 Query: {request.query}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Query execution failed",
                "message": str(e),
                "query": request.query,
                "timestamp": datetime.now().isoformat()
            }
        )

@router.get("/test-connection", response_model=Dict[str, Any])
async def test_database_connection(db_service: DatabaseService = Depends(get_db_service)):
    """Test database connection endpoint"""
    try:
        db_status = await db_service.test_connection()
        
        return {
            "success": True,
            "message": "Database connection test completed",
            "database": db_status,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail={
                "success": False,
                "error": "Database connection failed",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.get("/schema", response_model=Dict[str, Any])
async def get_database_schema(db_service: DatabaseService = Depends(get_db_service)):
    """Get database schema information"""
    try:
        db_status = await db_service.test_connection()
        if not db_status.get('connected', False):
            raise HTTPException(
                status_code=503,
                detail={
                    "success": False,
                    "error": "Database connection failed",
                    "message": "Unable to connect to Oracle database"
                }
            )
        
        # Query to get table information
        schema_query = """
            SELECT 
                table_name,
                owner as schema_name
            FROM all_tables 
            WHERE owner = UPPER('SYSTEM')
            ORDER BY table_name
        """
        
        result = await db_service.execute_query(schema_query)
        
        return {
            "success": True,
            "message": "Schema information retrieved successfully",
            "data": {
                "tables": result.get('rows', []),
                "count": len(result.get('rows', []))
            },
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        print(f"❌ Schema Query Error: {str(e)}")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Schema query failed",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.post("/generate", response_model=Dict[str, Any])
async def generate_sql_query(request: QueryGenerationRequest):
    """Generate dynamic SQL query endpoint"""
    try:
        print(f"🔧 Generating SQL Query:")
        print(f"📋 Table: {request.tableName}")
        print(f"📊 Columns: {request.columns}")
        print(f"🔍 Filters: {request.filters}")
        print(f"📈 Sorting: {request.sorting}")
        print(f"📄 Pagination: {request.pagination}")
        print(f"🗄️ Database Type: {request.dbType}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        # Generate the query
        result = generate_query({
            'tableName': request.tableName,
            'columns': request.columns,
            'filters': request.filters,
            'sorting': request.sorting,
            'pagination': request.pagination,
            'dbType': request.dbType,
            'joins': request.joins,
            'groupBy': request.groupBy,
            'having': request.having
        })
        
        print("✅ Query generated successfully")
        print(f"📝 Generated Query:")
        print(result['query'])
        print(f"📊 Query Metadata: {result['metadata']}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "SQL query generated successfully",
            "data": {
                "query": result['query'],
                "metadata": result['metadata'],
                "timestamp": datetime.now().isoformat()
            }
        }
        
    except Exception as e:
        print(f"❌ Query Generation Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"📝 Request: {request.dict()}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Query generation failed",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.post("/analytical", response_model=Dict[str, Any])
async def generate_analytical_query(request: AnalyticalQueryRequest):
    """Generate analytical queries endpoint"""
    try:
        print(f"📊 Generating Analytical Query:")
        print(f"🔬 Type: {request.type}")
        print(f"📋 Table: {request.tableName}")
        print(f"📊 Column: {request.column}")
        print(f"🗄️ Database Type: {request.dbType}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        analytical_queries = generate_analytical_queries()
        result = None
        
        if request.type == 'count':
            result = analytical_queries.count(request.tableName, request.filters, request.dbType)
        elif request.type == 'distinct':
            if not request.column:
                raise ValueError('Column is required for distinct query')
            result = analytical_queries.distinct(request.tableName, request.column, request.filters, request.dbType)
        elif request.type == 'summary':
            if not request.column:
                raise ValueError('Column is required for summary query')
            result = analytical_queries.summary(request.tableName, request.column, request.filters, request.dbType)
        elif request.type == 'recent':
            result = analytical_queries.recent(request.tableName, request.limit, request.dateColumn, request.dbType)
        elif request.type == 'dateRange':
            if not request.startDate or not request.endDate:
                raise ValueError('Start date and end date are required for date range query')
            result = analytical_queries.by_date_range(request.tableName, request.startDate, request.endDate, request.dateColumn, request.dbType)
        else:
            raise ValueError(f'Unknown analytical query type: {request.type}')
        
        print("✅ Analytical query generated successfully")
        print(f"📝 Generated Query:")
        print(result['query'])
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "Analytical query generated successfully",
            "data": {
                "query": result['query'],
                "metadata": result['metadata'],
                "type": request.type,
                "timestamp": datetime.now().isoformat()
            }
        }
        
    except Exception as e:
        print(f"❌ Analytical Query Generation Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"📝 Request: {request.dict()}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Analytical query generation failed",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.post("/business", response_model=Dict[str, Any])
async def generate_business_query(request: BusinessQueryRequest):
    """Generate business queries endpoint"""
    try:
        print(f"💼 Generating Business Query:")
        print(f"🔬 Type: {request.type}")
        print(f"📋 Table: {request.tableName}")
        print(f"🗄️ Database Type: {request.dbType}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        business_queries = generate_business_queries()
        result = None
        
        if request.type == 'active':
            result = business_queries.get_active(request.tableName, request.dbType)
        elif request.type == 'byStatus':
            if not request.status:
                raise ValueError('Status is required for status query')
            result = business_queries.get_by_status(request.tableName, request.status, request.dbType)
        elif request.type == 'today':
            result = business_queries.get_today(request.tableName, request.dateColumn, request.dbType)
        elif request.type == 'topByValue':
            if not request.valueColumn:
                raise ValueError('Value column is required for top by value query')
            result = business_queries.get_top_by_value(request.tableName, request.valueColumn, request.limit, request.dbType)
        else:
            raise ValueError(f'Unknown business query type: {request.type}')
        
        print("✅ Business query generated successfully")
        print(f"📝 Generated Query:")
        print(result['query'])
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "Business query generated successfully",
            "data": {
                "query": result['query'],
                "metadata": result['metadata'],
                "type": request.type,
                "timestamp": datetime.now().isoformat()
            }
        }
        
    except Exception as e:
        print(f"❌ Business Query Generation Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"📝 Request: {request.dict()}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Business query generation failed",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.get("/columns", response_model=Dict[str, Any])
async def get_common_columns():
    """Get available common columns endpoint"""
    try:
        print("📋 Retrieving common columns list")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "Common columns retrieved successfully",
            "data": {
                "columns": COMMON_COLUMNS,
                "count": len(COMMON_COLUMNS),
                "categories": {
                    "identifiers": ["ID", "UUID", "GUID"],
                    "timestamps": ["CREATED_AT", "UPDATED_AT", "DELETED_AT", "CREATED_DATE", "UPDATED_DATE", "MODIFIED_DATE"],
                    "status": ["STATUS", "IS_ACTIVE", "IS_DELETED", "IS_ENABLED", "IS_VISIBLE"],
                    "names": ["NAME", "TITLE", "DESCRIPTION", "FULL_NAME", "FIRST_NAME", "LAST_NAME"],
                    "contact": ["EMAIL", "PHONE", "ADDRESS", "CITY", "STATE", "COUNTRY", "ZIP_CODE", "POSTAL_CODE"],
                    "business": ["COMPANY", "DEPARTMENT", "POSITION", "ROLE", "TYPE", "CATEGORY"],
                    "financial": ["AMOUNT", "PRICE", "COST", "VALUE", "SALARY", "REVENUE", "PROFIT"],
                    "quantities": ["QUANTITY", "COUNT", "TOTAL", "NUMBER"],
                    "dates": ["DATE", "START_DATE", "END_DATE", "DUE_DATE", "EXPIRY_DATE"],
                    "user_tracking": ["CREATED_BY", "UPDATED_BY", "USER_ID", "OWNER_ID"],
                    "additional": ["NOTES", "COMMENTS", "TAGS", "PRIORITY", "LEVEL", "RANK", "ORDER", "SORT_ORDER"]
                }
            },
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        print(f"❌ Columns Retrieval Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=500,
            detail={
                "success": False,
                "error": "Failed to retrieve common columns",
                "message": str(e),
                "timestamp": datetime.now().isoformat()
            }
        )

@router.post("/execute-generated", response_model=Dict[str, Any])
async def execute_generated_query(
    request: GeneratedQueryRequest,
    db_service: DatabaseService = Depends(get_db_service)
):
    """Execute generated query endpoint"""
    try:
        print(f"🚀 Executing Generated SQL Query:")
        print(f"📝 Description: {request.description}")
        print(f"💾 Query: {request.query}")
        print(f"🗄️ Database Type: {request.dbType}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        # For now, just simulate query execution without database
        print("🔍 Database connection not configured - simulating query execution")
        print("📝 This is where your generated SQL query would be executed against the database")
        print("💡 To enable real database execution, configure database connection in .env file")
        
        # Simulate query execution time
        start_time = time.time()
        await asyncio.sleep(0.15)  # Simulate 150ms execution
        execution_time = (time.time() - start_time) * 1000
        
        # Generate mock results based on query type
        mock_results = generate_mock_results(request.query)
        
        print("✅ Generated query simulation completed")
        print(f"📊 Simulated result rows: {len(mock_results)}")
        print(f"⏱️ Simulated execution time: {execution_time:.2f}ms")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        return {
            "success": True,
            "message": "Generated query simulated successfully (no database connection configured)",
            "data": {
                "query": request.query,
                "description": request.description,
                "result": mock_results,
                "meta": {
                    "rowCount": len(mock_results),
                    "executionTime": f"{execution_time:.2f}ms",
                    "timestamp": datetime.now().isoformat(),
                    "note": "This is simulated data - configure database connection for real results"
                }
            }
        }
        
    except Exception as e:
        print(f"❌ Generated Query Execution Error:")
        print(f"🔍 Error: {str(e)}")
        print(f"📝 Query: {request.query}")
        print(f"⏰ Timestamp: {datetime.now().isoformat()}")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error": "Generated query execution failed",
                "message": str(e),
                "query": request.query,
                "timestamp": datetime.now().isoformat()
            }
        )

