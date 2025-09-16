"""
Rate limiting middleware for FastAPI
Implements token bucket algorithm for rate limiting
"""

import time
import asyncio
from typing import Dict, Optional
from collections import defaultdict
import os

class RateLimiter:
    """Rate limiter using token bucket algorithm"""
    
    def __init__(self):
        # Rate limiting configuration
        self.window_ms = int(os.getenv('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000))  # 15 minutes
        self.max_requests = int(os.getenv('RATE_LIMIT_MAX_REQUESTS', 100))
        
        # Token bucket for each IP
        self.buckets: Dict[str, Dict] = defaultdict(lambda: {
            'tokens': self.max_requests,
            'last_refill': time.time()
        })
        
        # Cleanup task - will be started when event loop is available
        self._cleanup_task = None
        self._cleanup_started = False
    
    async def _start_cleanup_task(self):
        """Start cleanup task for old buckets - call this when event loop is running"""
        if self._cleanup_started:
            return
            
        async def cleanup():
            while True:
                await asyncio.sleep(300)  # Cleanup every 5 minutes
                self._cleanup_old_buckets()
        
        self._cleanup_task = asyncio.create_task(cleanup())
        self._cleanup_started = True
    
    def _cleanup_old_buckets(self):
        """Remove old buckets that haven't been used recently"""
        current_time = time.time()
        old_buckets = []
        
        for ip, bucket in self.buckets.items():
            if current_time - bucket['last_refill'] > self.window_ms / 1000 * 2:  # 2x window
                old_buckets.append(ip)
        
        for ip in old_buckets:
            del self.buckets[ip]
    
    async def is_allowed(self, client_ip: str) -> bool:
        """Check if request is allowed for given IP"""
        current_time = time.time()
        bucket = self.buckets[client_ip]
        
        # Calculate time since last refill
        time_passed = current_time - bucket['last_refill']
        
        # Refill tokens based on time passed
        if time_passed > 0:
            tokens_to_add = (time_passed / (self.window_ms / 1000)) * self.max_requests
            bucket['tokens'] = min(self.max_requests, bucket['tokens'] + tokens_to_add)
            bucket['last_refill'] = current_time
        
        # Check if we have tokens available
        if bucket['tokens'] >= 1:
            bucket['tokens'] -= 1
            return True
        
        return False
    
    def get_retry_after(self) -> int:
        """Get retry after time in seconds"""
        return self.window_ms // 1000
    
    def get_remaining_tokens(self, client_ip: str) -> int:
        """Get remaining tokens for an IP"""
        if client_ip not in self.buckets:
            return self.max_requests
        
        current_time = time.time()
        bucket = self.buckets[client_ip]
        
        # Calculate current tokens
        time_passed = current_time - bucket['last_refill']
        if time_passed > 0:
            tokens_to_add = (time_passed / (self.window_ms / 1000)) * self.max_requests
            bucket['tokens'] = min(self.max_requests, bucket['tokens'] + tokens_to_add)
            bucket['last_refill'] = current_time
        
        return int(bucket['tokens'])
    
    def reset_bucket(self, client_ip: str):
        """Reset bucket for an IP (for testing or manual reset)"""
        if client_ip in self.buckets:
            del self.buckets[client_ip]
    
    def get_stats(self) -> Dict[str, any]:
        """Get rate limiter statistics"""
        return {
            'window_ms': self.window_ms,
            'max_requests': self.max_requests,
            'active_buckets': len(self.buckets),
            'total_ips': len(self.buckets)
        }

