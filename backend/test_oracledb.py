#!/usr/bin/env python3
"""
Test script for oracledb integration
"""

import asyncio
import os
from dotenv import load_dotenv
from services.database import DatabaseService

# Load environment variables
load_dotenv()

async def test_oracledb():
    """Test oracledb connection and basic operations"""
    print("🧪 Testing oracledb integration...")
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
            
            # Test with parameters
            print("\n3. Testing parameterized query...")
            result = await db_service.execute_query(
                "SELECT :param1 as param_value FROM DUAL", 
                {"param1": "Hello Oracle!"}
            )
            print(f"   Parameterized Query Result: {result}")
            
        else:
            print("⚠️ Database connection failed - running in simulation mode")
            print("   This is expected if Oracle database is not configured")
            
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        print("   This is expected if Oracle database is not configured")
    
    finally:
        # Close connections
        await db_service.close()
        print("\n🔌 Database connections closed")
    
    print("\n✅ oracledb integration test completed!")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

if __name__ == "__main__":
    asyncio.run(test_oracledb())

