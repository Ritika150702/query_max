#!/usr/bin/env python3
"""
Test script for Oracle database connection with your specific configuration
"""

import asyncio
import os
from dotenv import load_dotenv
from services.database import DatabaseService

# Load environment variables
load_dotenv()

async def test_oracle_connection():
    """Test Oracle database connection with your specific configuration"""
    print("🧪 Testing Oracle Database Connection...")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Display connection details
    print(f"📡 Host: {os.getenv('ORACLE_HOST', 'Not set')}")
    print(f"🔌 Port: {os.getenv('ORACLE_PORT', 'Not set')}")
    print(f"🆔 SID: {os.getenv('ORACLE_SID', 'Not set')}")
    print(f"👤 User: {os.getenv('ORACLE_USER', 'Not set')}")
    print(f"🔑 Password: {'*' * len(os.getenv('ORACLE_PASSWORD', ''))}")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Initialize database service
    db_service = DatabaseService()
    
    try:
        # Test connection
        print("1. Testing database connection...")
        connection_status = await db_service.test_connection()
        print(f"   Connection Status: {connection_status}")
        
        if connection_status.get('connected'):
            print("✅ Database connection successful!")
            
            # Test simple query
            print("\n2. Testing simple query...")
            result = await db_service.execute_query("SELECT 1 as test_value FROM DUAL")
            print(f"   Query Result: {result}")
            
            # Test schema access
            print("\n3. Testing schema access...")
            try:
                result = await db_service.execute_query("SELECT USER as current_user FROM DUAL")
                print(f"   Current User: {result}")
            except Exception as e:
                print(f"   Schema access test: {str(e)}")
            
            # Test table listing
            print("\n4. Testing table listing...")
            try:
                result = await db_service.execute_query("""
                    SELECT table_name, owner 
                    FROM all_tables 
                    WHERE owner = UPPER('SCPOMGR')
                    ORDER BY table_name
                """)
                print(f"   Tables in SCPOMGR schema: {len(result.get('rows', []))} tables found")
                if result.get('rows'):
                    print("   First 5 tables:")
                    for i, table in enumerate(result['rows'][:5]):
                        print(f"     {i+1}. {table.get('TABLE_NAME', 'Unknown')}")
            except Exception as e:
                print(f"   Table listing test: {str(e)}")
            
        else:
            print("❌ Database connection failed!")
            print(f"   Error: {connection_status.get('error', 'Unknown error')}")
            print("\n💡 Troubleshooting tips:")
            print("   - Check if Oracle database is running")
            print("   - Verify network connectivity to 65.20.86.131:1521")
            print("   - Confirm SID 'test' is correct")
            print("   - Verify username/password: SCPOMGR/SCPOMGR")
            print("   - Check firewall settings")
            
    except Exception as e:
        print(f"❌ Test failed with exception: {str(e)}")
        print("\n💡 Common issues:")
        print("   - Network connectivity problems")
        print("   - Oracle database not running")
        print("   - Incorrect connection parameters")
        print("   - Firewall blocking port 1521")
    
    finally:
        # Close connections
        await db_service.close()
        print("\n🔌 Database connections closed")
    
    print("\n✅ Oracle connection test completed!")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

if __name__ == "__main__":
    asyncio.run(test_oracle_connection())

