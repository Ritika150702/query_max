"""
Database service for Oracle database operations
Converted from Node.js to Python with oracledb support
"""

import oracledb
import os
import logging
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import asyncio
from contextlib import asynccontextmanager
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

class DatabaseService:
    """Oracle database service with connection pooling"""
    
    def __init__(self):
        self.pool = None
        self.db_config = {
            'user': os.getenv('ORACLE_USER', 'SCPOMGR'),
            'password': os.getenv('ORACLE_PASSWORD', 'SCPOMGR'),
            'host': os.getenv('ORACLE_HOST', '65.20.86.131'),
            'port': int(os.getenv('ORACLE_PORT', '1521')),
            'service_name': os.getenv('ORACLE_SERVICE_NAME', ''),
            'sid': os.getenv('ORACLE_SID', 'test'),
            'min': 1,
            'max': 10,
            'increment': 1,
            'timeout': 60,
            'ping_interval': 60
        }
    
    async def initialize(self) -> bool:
        """Initialize Oracle connection pool"""
        try:
            # Initialize Oracle client with proper configuration
            try:
                # Try to initialize without specifying lib_dir first
                oracledb.init_oracle_client()
                logger.info("✅ Oracle client initialized successfully")
            except Exception as init_error:
                logger.warning(f"⚠️ Oracle client initialization failed: {str(init_error)}")
                # Try with common Oracle client paths
                oracle_client_paths = [
                    os.getenv('ORACLE_CLIENT_PATH'),
                    r'C:\oracle\instantclient_21_8',
                    r'C:\oracle\instantclient_19_8',
                    r'C:\oracle\instantclient_18_8',
                    r'C:\instantclient_21_8',
                    r'C:\instantclient_19_8',
                    r'C:\instantclient_18_8'
                ]
                
                client_initialized = False
                for client_path in oracle_client_paths:
                    if client_path and os.path.exists(client_path):
                        try:
                            oracledb.init_oracle_client(lib_dir=client_path)
                            logger.info(f"✅ Oracle client initialized with path: {client_path}")
                            client_initialized = True
                            break
                        except Exception as path_error:
                            logger.warning(f"⚠️ Failed to initialize with path {client_path}: {str(path_error)}")
                            continue
                
                if not client_initialized:
                    logger.warning("⚠️ Could not initialize Oracle client, trying without explicit initialization")
            
            # Create DSN for oracledb
            # Check if we're using SID or service name
            if self.db_config.get('sid') and self.db_config['sid'].strip():
                # Use SID format: (DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=host)(PORT=port))(CONNECT_DATA=(SID=sid)))
                dsn = f"(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST={self.db_config['host']})(PORT={self.db_config['port']}))(CONNECT_DATA=(SID={self.db_config['sid']})))"
                logger.info(f"🔗 Using SID connection: {self.db_config['host']}:{self.db_config['port']}:{self.db_config['sid']}")
            else:
                # Use service name format: (DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=host)(PORT=port))(CONNECT_DATA=(SERVICE_NAME=service_name)))
                dsn = f"(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST={self.db_config['host']})(PORT={self.db_config['port']}))(CONNECT_DATA=(SERVICE_NAME={self.db_config['service_name']})))"
                logger.info(f"🔗 Using service name connection: {self.db_config['host']}:{self.db_config['port']}/{self.db_config['service_name']}")
            
            # Create connection pool
            self.pool = oracledb.create_pool(
                user=self.db_config['user'],
                password=self.db_config['password'],
                dsn=dsn,
                min=self.db_config['min'],
                max=self.db_config['max'],
                increment=self.db_config['increment'],
                timeout=self.db_config['timeout'],
                ping_interval=self.db_config['ping_interval']
            )
            
            logger.info("✅ Oracle connection pool created successfully")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to create Oracle connection pool: {str(e)}")
            return False
    
    async def test_connection(self) -> Dict[str, Any]:
        """Test database connection"""
        try:
            if not self.pool:
                initialized = await self.initialize()
                if not initialized:
                    return {
                        'connected': False,
                        'error': 'Failed to initialize connection pool',
                        'timestamp': datetime.now().isoformat()
                    }
            
            # Get connection from pool
            with self.pool.acquire() as connection:
                cursor = connection.cursor()
                cursor.execute("SELECT 1 as test FROM DUAL")
                result = cursor.fetchone()
                cursor.close()
            
            return {
                'connected': True,
                'message': 'Database connection successful',
                'timestamp': datetime.now().isoformat(),
                'pool_status': {
                    'connections_open': self.pool.opened,
                    'connections_in_use': self.pool.busy
                }
            }
            
        except Exception as e:
            logger.error(f"❌ Database connection test failed: {str(e)}")
            return {
                'connected': False,
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }
    
    @asynccontextmanager
    async def get_connection(self):
        """Context manager for database connections"""
        connection = None
        try:
            if not self.pool:
                await self.initialize()
            
            connection = self.pool.acquire()
            yield connection
        except Exception as e:
            logger.error(f"❌ Error getting database connection: {str(e)}")
            raise
        finally:
            if connection:
                try:
                    connection.close()
                except Exception as e:
                    logger.error(f"⚠️ Error closing database connection: {str(e)}")
    
    async def execute_query(self, query: str, bind_params: Optional[Dict] = None) -> Dict[str, Any]:
        """Execute SQL query with parameters"""
        import time
        start_time = time.time()
        
        try:
            async with self.get_connection() as connection:
                logger.info("🔗 Database connection established")
                logger.info(f"📝 Executing query: {query[:100]}{'...' if len(query) > 100 else ''}")
                
                cursor = connection.cursor()
                
                # Execute query with parameters
                if bind_params:
                    cursor.execute(query, bind_params)
                else:
                    cursor.execute(query)
                
                # Fetch results
                rows = cursor.fetchall()
                
                # Get column names
                columns = [desc[0] for desc in cursor.description] if cursor.description else []
                
                # Convert rows to list of dictionaries
                result_rows = []
                for row in rows:
                    row_dict = {}
                    for i, value in enumerate(row):
                        column_name = columns[i] if i < len(columns) else f"COL_{i}"
                        row_dict[column_name] = value
                    result_rows.append(row_dict)
                
                execution_time = (time.time() - start_time) * 1000  # Convert to milliseconds
                
                logger.info("✅ Query executed successfully")
                logger.info(f"⏱️ Execution time: {execution_time:.2f}ms")
                logger.info(f"📊 Rows returned: {len(result_rows)}")
                
                return {
                    'rows': result_rows,
                    'meta': {
                        'execution_time': f"{execution_time:.2f}ms",
                        'row_count': len(result_rows),
                        'timestamp': datetime.now().isoformat()
                    }
                }
                
        except Exception as e:
            execution_time = (time.time() - start_time) * 1000
            
            logger.error("❌ Query execution failed:")
            logger.error(f"🔍 Error: {str(e)}")
            logger.error(f"📝 Query: {query}")
            logger.error(f"⏱️ Failed after: {execution_time:.2f}ms")
            
            raise Exception(f"Query execution failed: {str(e)}")
    
    async def close(self):
        """Close database pool"""
        try:
            if self.pool:
                self.pool.close()
                self.pool = None
                logger.info("🔌 Oracle connection pool closed")
        except Exception as e:
            logger.error(f"❌ Error closing connection pool: {str(e)}")
    
    def get_pool_status(self) -> Dict[str, Any]:
        """Get current pool status"""
        if not self.pool:
            return {'status': 'not_initialized'}
        
        return {
            'status': 'active',
            'opened': self.pool.opened,
            'busy': self.pool.busy,
            'max': self.pool.max,
            'min': self.pool.min
        }

# Global database service instance
db_service = DatabaseService()

# Graceful shutdown handlers
import signal
import sys

def signal_handler(signum, frame):
    """Handle shutdown signals"""
    logger.info(f"\n🛑 Received signal {signum}, closing database connections...")
    asyncio.create_task(db_service.close())
    sys.exit(0)

signal.signal(signal.SIGINT, signal_handler)
signal.signal(signal.SIGTERM, signal_handler)
