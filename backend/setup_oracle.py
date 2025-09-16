#!/usr/bin/env python3
"""
Setup script for Oracle database connection
"""

import os
import shutil

def setup_oracle_env():
    """Setup Oracle environment configuration"""
    print("🔧 Setting up Oracle Database Configuration...")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Check if .env exists
    if os.path.exists('.env'):
        print("⚠️ .env file already exists!")
        response = input("Do you want to overwrite it? (y/N): ").lower()
        if response != 'y':
            print("❌ Setup cancelled")
            return
    
    # Copy production env to .env
    if os.path.exists('env.production'):
        shutil.copy('env.production', '.env')
        print("✅ Created .env file with Oracle database configuration")
    else:
        print("❌ env.production file not found!")
        return
    
    # Display configuration
    print("\n📋 Oracle Database Configuration:")
    print("   Host: 65.20.86.131")
    print("   Port: 1521")
    print("   SID: test")
    print("   Schema: SCPOMGR")
    print("   User: SCPOMGR")
    print("   Password: SCPOMGR")
    
    print("\n🚀 Next steps:")
    print("1. Activate your virtual environment:")
    print("   venv\\Scripts\\activate")
    print("\n2. Install dependencies:")
    print("   pip install -r requirements.txt")
    print("\n3. Test Oracle connection:")
    print("   python test_oracle_connection.py")
    print("\n4. Start the FastAPI server:")
    print("   python start.py")
    
    print("\n✅ Setup completed!")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

if __name__ == "__main__":
    setup_oracle_env()

