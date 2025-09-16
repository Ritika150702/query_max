#!/usr/bin/env python3
"""
Simple Oracle database connection test
"""

import asyncio
import os
import sys

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Set environment variables directly
os.environ['ORACLE_USER'] = 'SCPOMGR'
os.environ['ORACLE_PASSWORD'] = 'SCPOMGR'
os.environ['ORACLE_HOST'] = '65.20.86.131'
os.environ['ORACLE_PORT'] = '1521'
os.environ['ORACLE_SID'] = 'test'
os.environ['ORACLE_SERVICE_NAME'] = ''

from services.database import DatabaseService

async def test_simple_connection():
    """Test Oracle database connection"""
    print("🚀 Testing Oracle Database Connection")
    print("=" * 50)
    
    # Display connection details
    print(f"📊 Connection Details:")
    print(f"   Host: {os.environ.get('ORACLE_HOST')}")
    print(f"   Port: {os.environ.get('ORACLE_PORT')}")
    print(f"   SID: {os.environ.get('ORACLE_SID')}")
    print(f"   User: {os.environ.get('ORACLE_USER')}")
    print()
    
    # Initialize database service
    db_service = DatabaseService()
    
    try:
        # Test connection
        print("🔗 Testing database connection...")
        connection_status = await db_service.test_connection()
        
        if connection_status['connected']:
            print("✅ Database connection successful!")
            print(f"   Message: {connection_status['message']}")
            print(f"   Timestamp: {connection_status['timestamp']}")
            
            # Test basic query
            print("\n📝 Testing basic query...")
            try:
                result = await db_service.execute_query("SELECT 1 as test_value FROM DUAL")
                print("✅ Basic query executed successfully!")
                print(f"   Result: {result['rows']}")
            except Exception as e:
                print(f"❌ Basic query failed: {str(e)}")
                
        else:
            print("❌ Database connection failed!")
            print(f"   Error: {connection_status.get('error', 'Unknown error')}")
            print(f"   Timestamp: {connection_status['timestamp']}")
            
    except Exception as e:
        print(f"❌ Connection test failed: {str(e)}")
        
    finally:
        # Close database connections
        try:
            await db_service.close()
            print("\n🔌 Database connections closed")
        except Exception as e:
            print(f"⚠️ Error closing connections: {str(e)}")
    
    print("\n✅ Oracle connection test completed!")

if __name__ == "__main__":
    asyncio.run(test_simple_connection())


