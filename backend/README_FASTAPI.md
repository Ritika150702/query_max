# Query Max Backend - FastAPI Version

This is the FastAPI version of the Query Max backend server, converted from Express.js for better performance and type safety.

## Features

- **FastAPI Framework**: Modern, fast web framework for building APIs with Python
- **Oracle Database Support**: Full Oracle database integration with connection pooling using oracledb
- **SQL Query Generation**: Dynamic SQL query generation with support for multiple database types
- **Rate Limiting**: Built-in rate limiting to prevent abuse
- **Security Middleware**: XSS protection and request validation
- **CORS Support**: Configurable CORS for frontend integration
- **Health Checks**: Comprehensive health monitoring endpoints
- **Type Safety**: Full type hints and Pydantic validation

## Installation

1. **Activate your virtual environment**:
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `ORACLE_HOST` | Oracle database host | localhost |
| `ORACLE_PORT` | Oracle database port | 1521 |
| `ORACLE_SERVICE_NAME` | Oracle service name | XE |
| `ORACLE_USER` | Oracle username | system |
| `ORACLE_PASSWORD` | Oracle password | oracle |
| `ORACLE_CLIENT_PATH` | Oracle client library path | - |
| `CORS_ORIGIN` | Allowed CORS origins | http://localhost:3000,http://localhost:5173 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## Running the Server

### Development Mode
```bash
python start.py
```

### Production Mode
```bash
uvicorn main:app --host 0.0.0.0 --port 5000
```

### With Gunicorn (Production)
```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:5000
```

## API Endpoints

### Health Endpoints
- `GET /` - Root endpoint with server info
- `GET /api/health/` - Basic health check
- `GET /api/health/detailed` - Detailed health check with system info
- `GET /api/health/database` - Database-specific health check

### SQL Endpoints
- `POST /api/sql/execute` - Execute SQL query
- `GET /api/sql/test-connection` - Test database connection
- `GET /api/sql/schema` - Get database schema
- `POST /api/sql/generate` - Generate dynamic SQL query
- `POST /api/sql/analytical` - Generate analytical queries
- `POST /api/sql/business` - Generate business queries
- `GET /api/sql/columns` - Get common column definitions
- `POST /api/sql/execute-generated` - Execute generated query

## API Documentation

Once the server is running, you can access:
- **Swagger UI**: http://localhost:5000/docs
- **ReDoc**: http://localhost:5000/redoc

## Project Structure

```
backend/
├── main.py                 # FastAPI application entry point
├── start.py               # Startup script
├── requirements.txt       # Python dependencies
├── env.example           # Environment variables template
├── routes/               # API route handlers
│   ├── __init__.py
│   ├── health.py         # Health check endpoints
│   └── sql.py           # SQL-related endpoints
├── services/             # Business logic services
│   ├── __init__.py
│   ├── database.py       # Database service
│   └── sql_query_generator.py  # SQL query generation
├── middleware/           # Custom middleware
│   ├── __init__.py
│   ├── validation.py     # Pydantic validation models
│   ├── rate_limiter.py   # Rate limiting middleware
│   └── security.py       # Security middleware
└── docs/                 # Documentation
    ├── README_FASTAPI.md
    └── ...
```

## Key Differences from Express.js Version

1. **Type Safety**: Full type hints and Pydantic validation
2. **Performance**: FastAPI is significantly faster than Express.js
3. **Auto Documentation**: Automatic OpenAPI/Swagger documentation
4. **Async Support**: Native async/await support throughout
5. **Validation**: Pydantic models for request/response validation
6. **Dependency Injection**: FastAPI's dependency injection system

## Database Setup

### Oracle Database
1. **Thin Mode (Recommended)**: No Oracle client installation required
   - oracledb works in thin mode by default
   - Just configure database connection parameters
   
2. **Thick Mode**: Requires Oracle Instant Client installation
   - Install Oracle Instant Client
   - Set `ORACLE_CLIENT_PATH` in your `.env` file
   - Configure database connection parameters
   
3. Test connection with `/api/health/database` endpoint

### Without Database (Simulation Mode)
The server can run without a database connection in simulation mode, returning mock data for all SQL queries.

## Security Features

- **Rate Limiting**: Prevents abuse with configurable limits
- **XSS Protection**: Blocks malicious content in requests
- **SQL Injection Prevention**: Parameterized queries and input validation
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Input Validation**: Pydantic models validate all inputs

## Monitoring and Logging

- **Health Checks**: Multiple health check endpoints
- **System Monitoring**: CPU, memory, and disk usage monitoring
- **Request Logging**: Detailed request/response logging
- **Error Handling**: Comprehensive error handling and reporting

## Development

### Code Style
- Follow PEP 8 guidelines
- Use type hints throughout
- Document all functions and classes
- Use meaningful variable names

### Testing
```bash
# Run tests
pytest

# Run with coverage
pytest --cov=.
```

### Code Formatting
```bash
# Format code
black .

# Sort imports
isort .

# Lint code
flake8 .
```

## Deployment

### Docker
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 5000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Troubleshooting

### Common Issues

1. **Oracle Client Not Found (Thick Mode)**
   - Install Oracle Instant Client
   - Set `ORACLE_CLIENT_PATH` environment variable
   - Or switch to thin mode by removing `ORACLE_CLIENT_PATH`

2. **CORS Issues**
   - Check `CORS_ORIGIN` configuration
   - Ensure frontend URL is included

3. **Rate Limiting**
   - Adjust `RATE_LIMIT_MAX_REQUESTS` and `RATE_LIMIT_WINDOW_MS`
   - Check client IP in logs

4. **Database Connection**
   - Verify Oracle database is running
   - Check connection parameters
   - Test with `/api/health/database`

## Support

For issues and questions:
1. Check the logs for error messages
2. Verify environment configuration
3. Test individual endpoints
4. Check database connectivity

## License

MIT License - see LICENSE file for details.
