"""
Health check routes for FastAPI
Converted from Express.js to FastAPI
"""

from fastapi import APIRouter, Depends, HTTPException
from services.database import DatabaseService
from typing import Dict, Any
import psutil
import time
from datetime import datetime

router = APIRouter()

async def get_db_service() -> DatabaseService:
    """Dependency to get database service"""
    return DatabaseService()

@router.get("/", response_model=Dict[str, Any])
async def health_check(db_service: DatabaseService = Depends(get_db_service)):
    """Basic health check endpoint"""
    try:
        # Get system information
        memory_info = psutil.virtual_memory()
        
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "uptime": time.time(),
            "memory": {
                "total": memory_info.total,
                "available": memory_info.available,
                "percent": memory_info.percent,
                "used": memory_info.used,
                "free": memory_info.free
            },
            "database": {
                "connected": False,
                "message": "Database connection not configured - running in simulation mode",
                "note": "Configure Oracle database connection in .env file to enable real database operations"
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail={
                "status": "unhealthy",
                "timestamp": datetime.now().isoformat(),
                "error": str(e),
                "database": {"connected": False, "error": str(e)}
            }
        )

@router.get("/detailed", response_model=Dict[str, Any])
async def detailed_health_check(db_service: DatabaseService = Depends(get_db_service)):
    """Detailed health check endpoint"""
    try:
        # Get system information
        memory_info = psutil.virtual_memory()
        cpu_info = psutil.cpu_percent(interval=1)
        disk_info = psutil.disk_usage('/')
        
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "uptime": time.time(),
            "memory": {
                "total": memory_info.total,
                "available": memory_info.available,
                "percent": memory_info.percent,
                "used": memory_info.used,
                "free": memory_info.free
            },
            "cpu": {
                "percent": cpu_info,
                "count": psutil.cpu_count()
            },
            "disk": {
                "total": disk_info.total,
                "used": disk_info.used,
                "free": disk_info.free,
                "percent": (disk_info.used / disk_info.total) * 100
            },
            "environment": "development",
            "version": "1.0.0",
            "platform": "python",
            "database": {
                "connected": False,
                "message": "Database connection not configured - running in simulation mode",
                "note": "Configure Oracle database connection in .env file to enable real database operations"
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail={
                "status": "unhealthy",
                "timestamp": datetime.now().isoformat(),
                "error": str(e),
                "database": {"connected": False, "error": str(e)}
            }
        )

@router.get("/database", response_model=Dict[str, Any])
async def database_health_check(db_service: DatabaseService = Depends(get_db_service)):
    """Database-specific health check"""
    try:
        # Test database connection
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

