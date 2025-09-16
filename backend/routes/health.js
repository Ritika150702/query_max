import express from 'express'
import { testDatabaseConnection } from '../services/database.js'

const router = express.Router()

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    // For now, skip database connection test
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: { 
        connected: false, 
        message: 'Database connection not configured - running in simulation mode',
        note: 'Configure Oracle database connection in .env file to enable real database operations'
      }
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: { connected: false, error: error.message }
    })
  }
})

// Detailed health check
router.get('/detailed', async (req, res) => {
  try {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      environment: process.env.NODE_ENV,
      version: process.version,
      platform: process.platform,
      database: { 
        connected: false, 
        message: 'Database connection not configured - running in simulation mode',
        note: 'Configure Oracle database connection in .env file to enable real database operations'
      }
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: { connected: false, error: error.message }
    })
  }
})

export default router
