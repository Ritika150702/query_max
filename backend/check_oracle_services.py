#!/usr/bin/env python3
"""
Script to check available Oracle services and SIDs
"""

import oracledb
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def check_oracle_services():
    """Check what Oracle services are available"""
    print("🔍 Checking Oracle Database Services...")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Common Oracle service names and SIDs to try
    common_services = [
        'XE', 'XEPDB1', 'ORCL', 'ORCLPDB1', 'PDB1', 'PDBORCL',
        'test', 'TEST', 'dev', 'DEV', 'prod', 'PROD'
    ]
    
    host = os.getenv('ORACLE_HOST', 'localhost')
    port = int(os.getenv('ORACLE_PORT', '1521'))
    user = os.getenv('ORACLE_USER', 'system')
    password = os.getenv('ORACLE_PASSWORD', 'oracle')
    
    print(f"📡 Host: {host}")
    print(f"🔌 Port: {port}")
    print(f"👤 User: {user}")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    working_services = []
    
    for service in common_services:
        try:
            print(f"🧪 Testing service: {service}")
            
            # Try as service name
            dsn = f"{host}:{port}/{service}"
            connection = oracledb.connect(
                user=user,
                password=password,
                dsn=dsn
            )
            
            cursor = connection.cursor()
            cursor.execute("SELECT 1 FROM DUAL")
            result = cursor.fetchone()
            cursor.close()
            connection.close()
            
            print(f"   ✅ Service '{service}' works!")
            working_services.append(('service_name', service))
            
        except Exception as e:
            try:
                # Try as SID
                dsn = f"{host}:{port}:{service}"
                connection = oracledb.connect(
                    user=user,
                    password=password,
                    dsn=dsn
                )
                
                cursor = connection.cursor()
                cursor.execute("SELECT 1 FROM DUAL")
                result = cursor.fetchone()
                cursor.close()
                connection.close()
                
                print(f"   ✅ SID '{service}' works!")
                working_services.append(('sid', service))
                
            except Exception as e2:
                print(f"   ❌ Service/SID '{service}' failed: {str(e)[:100]}...")
    
    print("\n" + "="*60)
    if working_services:
        print("🎉 WORKING CONNECTIONS FOUND:")
        for conn_type, name in working_services:
            print(f"   {conn_type.upper()}: {name}")
        
        print("\n💡 To fix your connection, set one of these in your .env file:")
        for conn_type, name in working_services:
            if conn_type == 'service_name':
                print(f"   ORACLE_SERVICE_NAME={name}")
            else:
                print(f"   ORACLE_SID={name}")
    else:
        print("❌ No working connections found.")
        print("\n💡 Troubleshooting steps:")
        print("   1. Check if Oracle database is running")
        print("   2. Verify network connectivity")
        print("   3. Check firewall settings")
        print("   4. Verify username/password")
        print("   5. Check Oracle listener status")
    
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

if __name__ == "__main__":
    check_oracle_services()


