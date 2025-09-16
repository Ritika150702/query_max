#!/usr/bin/env python3
"""
Test Oracle database connection with new configuration
"""

import asyncio
import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.database import DatabaseService

async def test_oracle_connection():
    """Test Oracle database connection"""
    print("🚀 Testing Oracle Database Connection")
    print("=" * 50)
    
    # Display connection details
    print(f"📊 Connection Details:")
    print(f"   Host: {os.getenv('ORACLE_HOST', '65.20.86.131')}")
    print(f"   Port: {os.getenv('ORACLE_PORT', '1521')}")
    print(f"   SID: {os.getenv('ORACLE_SID', 'test')}")
    print(f"   User: {os.getenv('ORACLE_USER', 'SCPOMGR')}")
    print(f"   Schema: SCPOMGR")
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
            
            # Test schema access
            print("\n🔍 Testing schema access...")
            try:
                result = await db_service.execute_query("SELECT USER as current_user FROM DUAL")
                print("✅ Schema access test successful!")
                print(f"   Current User: {result['rows'][0]['CURRENT_USER']}")
            except Exception as e:
                print(f"❌ Schema access test failed: {str(e)}")
            
            # Test table listing
            print("\n📋 Testing table listing...")
            try:
                result = await db_service.execute_query("""
                    SELECT table_name, num_rows 
                    FROM user_tables 
                    WHERE rownum <= 5
                    ORDER BY table_name
                """)
                print("✅ Table listing successful!")
                print(f"   Found {len(result['rows'])} tables:")
                for row in result['rows']:
                    print(f"     - {row['TABLE_NAME']} ({row['NUM_ROWS']} rows)")
            except Exception as e:
                print(f"❌ Table listing failed: {str(e)}")
                
        else:
            print("❌ Database connection failed!")
            print(f"   Error: {connection_status.get('error', 'Unknown error')}")
            print(f"   Timestamp: {connection_status['timestamp']}")
            
            # Provide troubleshooting tips
            print("\n🔧 Troubleshooting Tips:")
            print("   1. Verify Oracle server is running on 65.20.86.131:1521")
            print("   2. Check if SID 'test' is correct")
            print("   3. Verify credentials: SCPOMGR/SCPOMGR")
            print("   4. Check network connectivity")
            print("   5. Ensure Oracle Instant Client is installed")
            
    except Exception as e:
        print(f"❌ Connection test failed: {str(e)}")
        print("\n🔧 Troubleshooting Tips:")
        print("   1. Install Oracle Instant Client")
        print("   2. Set ORACLE_CLIENT_PATH environment variable")
        print("   3. Check if oracledb package is installed: pip install oracledb")
        
    finally:
        # Close database connections
        try:
            await db_service.close()
            print("\n🔌 Database connections closed")
        except Exception as e:
            print(f"⚠️ Error closing connections: {str(e)}")
    
    print("\n✅ Oracle connection test completed!")

if __name__ == "__main__":
    asyncio.run(test_oracle_connection())


