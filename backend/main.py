"""
FastAPI Backend Server for Query Max - Oracle SQL query execution
Converted from Express.js to FastAPI for better performance and type safety
"""

from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer
import uvicorn
import os
import time
import psutil
from datetime import datetime
from typing import Optional, Dict, Any, List
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routers
from routes import health, sql
from services.database import DatabaseService
from middleware.rate_limiter import RateLimiter
from middleware.security import SecurityMiddleware

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Query Max Backend API",
    description="Backend server for Query Max - Oracle SQL query execution",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Security
security = HTTPBearer(auto_error=False)

# Initialize services
db_service = DatabaseService()
rate_limiter = RateLimiter()
security_middleware = SecurityMiddleware()

# CORS configuration
cors_origins = os.getenv("CORS_ORIGIN", "http://localhost:3000,http://localhost:5173,http://localhost:3001").split(",")
cors_origins = [origin.strip() for origin in cors_origins]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
)

# Trusted host middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.localhost"]
)

# Rate limiting middleware
@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host
    if not await rate_limiter.is_allowed(client_ip):
        return JSONResponse(
            status_code=429,
            content={
                "error": "Too many requests from this IP, please try again later.",
                "retryAfter": rate_limiter.get_retry_after()
            }
        )
    response = await call_next(request)
    return response

# Security middleware
@app.middleware("http")
async def security_middleware_handler(request: Request, call_next):
    response = await security_middleware.process_request(request)
    if response:
        return response
    return await call_next(request)

# Include routers
app.include_router(health.router, prefix="/api/health", tags=["health"])
app.include_router(sql.router, prefix="/api/sql", tags=["sql"])

# Root endpoint
@app.get("/", tags=["root"])
async def root():
    """Root endpoint with server information"""
    return {
        "message": "Query Max Backend Server",
        "version": "1.0.0",
        "author": "Optin Solutions",
        "status": "running",
        "timestamp": datetime.now().isoformat(),
        "framework": "FastAPI",
        "python_version": f"{psutil.Process().environ().get('PYTHON_VERSION', 'Unknown')}"
    }

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for unhandled errors"""
    logger.error(f"Global Error Handler: {str(exc)}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": str(exc) if os.getenv("NODE_ENV") == "development" else "An unexpected error occurred",
            "status": 500,
            "timestamp": datetime.now().isoformat()
        }
    )

# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logger.info("🚀 Query Max Backend Server starting up...")
    logger.info(f"📊 Environment: {os.getenv('NODE_ENV', 'development')}")
    logger.info(f"🌐 CORS Origins: {', '.join(cors_origins)}")
    logger.info(f"⏰ Started at: {datetime.now().isoformat()}")
    
    # Initialize database connection
    try:
        await db_service.initialize()
        logger.info("✅ Database service initialized")
    except Exception as e:
        logger.warning(f"⚠️ Database service initialization failed: {str(e)}")
    
    # Start rate limiter cleanup task
    try:
        await rate_limiter._start_cleanup_task()
        logger.info("✅ Rate limiter cleanup task started")
    except Exception as e:
        logger.warning(f"⚠️ Rate limiter cleanup task failed to start: {str(e)}")

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("🛑 Query Max Backend Server shutting down...")
    try:
        await db_service.close()
        logger.info("✅ Database connections closed")
    except Exception as e:
        logger.error(f"❌ Error during shutdown: {str(e)}")

# Health check dependency
async def get_db_service():
    """Dependency to get database service"""
    return db_service

# Make database service available to routers
app.dependency_overrides[get_db_service] = lambda: db_service

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("NODE_ENV") == "development",
        log_level="info"
    )
