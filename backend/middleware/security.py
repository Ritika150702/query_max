"""
Security middleware for FastAPI
Implements security headers and request validation
"""

from fastapi import Request, Response
from fastapi.responses import JSONResponse
import re
import os
from typing import Optional

class SecurityMiddleware:
    """Security middleware for request validation and headers"""
    
    def __init__(self):
        self.blocked_patterns = [
            r'<script[^>]*>.*?</script>',
            r'javascript:',
            r'vbscript:',
            r'onload\s*=',
            r'onerror\s*=',
            r'onclick\s*=',
            r'<iframe[^>]*>',
            r'<object[^>]*>',
            r'<embed[^>]*>',
            r'<link[^>]*>',
            r'<meta[^>]*>',
            r'<style[^>]*>',
            r'expression\s*\(',
            r'url\s*\(',
            r'@import',
            r'<.*?script.*?>',
            r'<.*?iframe.*?>',
            r'<.*?object.*?>',
            r'<.*?embed.*?>',
            r'<.*?link.*?>',
            r'<.*?meta.*?>',
            r'<.*?style.*?>'
        ]
    
    async def process_request(self, request: Request) -> Optional[Response]:
        """Process request for security validation"""
        try:
            # Check for XSS patterns in query parameters
            for param_name, param_value in request.query_params.items():
                if self._contains_malicious_content(str(param_value)):
                    return JSONResponse(
                        status_code=400,
                        content={
                            "error": "Malicious content detected",
                            "message": "Request contains potentially malicious content",
                            "timestamp": "2024-01-01T00:00:00Z"
                        }
                    )
            
            # Check for XSS patterns in path parameters
            if self._contains_malicious_content(request.url.path):
                return JSONResponse(
                    status_code=400,
                    content={
                        "error": "Malicious content detected",
                        "message": "Request path contains potentially malicious content",
                        "timestamp": "2024-01-01T00:00:00Z"
                    }
                )
            
            return None
            
        except Exception as e:
            # Log error but don't block request
            print(f"Security middleware error: {str(e)}")
            return None
    
    def _contains_malicious_content(self, content: str) -> bool:
        """Check if content contains malicious patterns"""
        content_lower = content.lower()
        
        for pattern in self.blocked_patterns:
            if re.search(pattern, content_lower, re.IGNORECASE | re.DOTALL):
                return True
        
        return False
    
    def add_security_headers(self, response: Response) -> Response:
        """Add security headers to response"""
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        
        return response
