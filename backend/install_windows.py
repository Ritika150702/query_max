#!/usr/bin/env python3
"""
Windows installation script for Oracle database dependencies
"""

import subprocess
import sys
import os

def run_command(command, description):
    """Run a command and return success status"""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} - Success!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} - Failed!")
        print(f"Error: {e.stderr}")
        return False

def install_oracle_dependencies():
    """Install Oracle database dependencies with fallback options"""
    print("🚀 Installing Oracle Database Dependencies for Windows...")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Method 1: Try oracledb with pre-compiled wheels
    print("\n📦 Method 1: Trying oracledb with pre-compiled wheels...")
    if run_command("pip install --only-binary=oracledb oracledb==1.4.2", "Installing oracledb"):
        print("✅ oracledb installed successfully!")
        return True
    
    # Method 2: Try oracledb without restrictions
    print("\n📦 Method 2: Trying oracledb without binary restrictions...")
    if run_command("pip install oracledb==1.4.2", "Installing oracledb"):
        print("✅ oracledb installed successfully!")
        return True
    
    # Method 3: Fallback to cx_Oracle
    print("\n📦 Method 3: Falling back to cx_Oracle...")
    if run_command("pip install cx-Oracle==8.3.0", "Installing cx_Oracle"):
        print("✅ cx_Oracle installed successfully!")
        print("⚠️ Note: Using cx_Oracle instead of oracledb")
        return True
    
    # Method 4: Try installing from requirements-windows.txt
    print("\n📦 Method 4: Trying Windows-specific requirements...")
    if run_command("pip install -r requirements-windows.txt", "Installing Windows requirements"):
        print("✅ Windows requirements installed successfully!")
        return True
    
    # Method 5: Try installing from requirements-fallback.txt
    print("\n📦 Method 5: Trying fallback requirements...")
    if run_command("pip install -r requirements-fallback.txt", "Installing fallback requirements"):
        print("✅ Fallback requirements installed successfully!")
        return True
    
    print("\n❌ All installation methods failed!")
    print("\n💡 Manual installation options:")
    print("1. Install Oracle Instant Client manually")
    print("2. Use conda instead of pip: conda install -c conda-forge oracledb")
    print("3. Use Docker for development")
    print("4. Install Visual Studio Build Tools for C++")
    
    return False

def install_other_dependencies():
    """Install other dependencies"""
    print("\n📦 Installing other dependencies...")
    
    dependencies = [
        "fastapi==0.104.1",
        "uvicorn[standard]==0.24.0",
        "pydantic==2.5.0",
        "httpx==0.25.2",
        "python-multipart==0.0.6",
        "psutil==5.9.6",
        "python-dotenv==1.0.0",
        "fastapi-cors==0.0.6"
    ]
    
    for dep in dependencies:
        if not run_command(f"pip install {dep}", f"Installing {dep}"):
            print(f"⚠️ Failed to install {dep}, continuing...")
    
    print("✅ Other dependencies installation completed!")

def main():
    """Main installation function"""
    print("🔧 Windows Oracle Database Setup")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    
    # Check Python version
    python_version = sys.version_info
    print(f"🐍 Python version: {python_version.major}.{python_version.minor}.{python_version.micro}")
    
    if python_version < (3, 8):
        print("❌ Python 3.8 or higher is required!")
        return False
    
    # Install Oracle dependencies
    oracle_success = install_oracle_dependencies()
    
    # Install other dependencies
    install_other_dependencies()
    
    if oracle_success:
        print("\n✅ Installation completed successfully!")
        print("\n🚀 Next steps:")
        print("1. Test Oracle connection: python test_oracle_connection.py")
        print("2. Start the server: python start.py")
    else:
        print("\n⚠️ Installation completed with warnings!")
        print("Oracle database functionality may not work properly.")
    
    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

if __name__ == "__main__":
    main()

