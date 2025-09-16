import React, { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

const ChartRenderer = ({ chartData, chartType, title }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!chartData || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas.getBoundingClientRect()
    
    // Set canvas size
    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height)
    
    // Draw chart based on type
    switch (chartType.toLowerCase()) {
      case 'bar chart':
        drawBarChart(ctx, chartData, width, height)
        break
      case 'line chart':
        drawLineChart(ctx, chartData, width, height)
        break
      case 'pie chart':
        drawPieChart(ctx, chartData, width, height)
        break
      case 'scatter plot':
        drawScatterPlot(ctx, chartData, width, height)
        break
      default:
        drawBarChart(ctx, chartData, width, height)
    }
  }, [chartData, chartType])

  const drawBarChart = (ctx, data, width, height) => {
    const padding = 40
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding
    
    // Find max value
    const maxValue = Math.max(...data.map(d => d.value))
    
    // Draw axes
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()
    
    // Draw bars
    const barWidth = chartWidth / data.length * 0.8
    const barSpacing = chartWidth / data.length * 0.2
    
    data.forEach((item, index) => {
      const barHeight = (item.value / maxValue) * chartHeight
      const x = padding + index * (barWidth + barSpacing) + barSpacing / 2
      const y = height - padding - barHeight
      
      // Draw bar
      ctx.fillStyle = getColor(index)
      ctx.fillRect(x, y, barWidth, barHeight)
      
      // Draw label
      ctx.fillStyle = '#374151'
      ctx.font = '12px Inter'
      ctx.textAlign = 'center'
      ctx.fillText(item.label, x + barWidth / 2, height - padding + 15)
      
      // Draw value
      ctx.fillText(item.value.toString(), x + barWidth / 2, y - 5)
    })
  }

  const drawLineChart = (ctx, data, width, height) => {
    const padding = 40
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding
    
    // Find max value
    const maxValue = Math.max(...data.map(d => d.value))
    
    // Draw axes
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()
    
    // Draw line
    ctx.strokeStyle = '#3B82F6'
    ctx.lineWidth = 2
    ctx.beginPath()
    
    data.forEach((item, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth
      const y = height - padding - (item.value / maxValue) * chartHeight
      
      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.stroke()
    
    // Draw points
    data.forEach((item, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth
      const y = height - padding - (item.value / maxValue) * chartHeight
      
      ctx.fillStyle = '#3B82F6'
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
    })
  }

  const drawPieChart = (ctx, data, width, height) => {
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) / 2 - 40
    
    const total = data.reduce((sum, item) => sum + item.value, 0)
    let currentAngle = 0
    
    data.forEach((item, index) => {
      const sliceAngle = (item.value / total) * 2 * Math.PI
      
      // Draw slice
      ctx.fillStyle = getColor(index)
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle)
      ctx.closePath()
      ctx.fill()
      
      // Draw label
      const labelAngle = currentAngle + sliceAngle / 2
      const labelX = centerX + Math.cos(labelAngle) * (radius + 20)
      const labelY = centerY + Math.sin(labelAngle) * (radius + 20)
      
      ctx.fillStyle = '#374151'
      ctx.font = '12px Inter'
      ctx.textAlign = 'center'
      ctx.fillText(item.label, labelX, labelY)
      
      currentAngle += sliceAngle
    })
  }

  const drawScatterPlot = (ctx, data, width, height) => {
    const padding = 40
    const chartWidth = width - 2 * padding
    const chartHeight = height - 2 * padding
    
    // Find max values
    const maxX = Math.max(...data.map(d => d.x))
    const maxY = Math.max(...data.map(d => d.y))
    
    // Draw axes
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()
    
    // Draw points
    data.forEach((item, index) => {
      const x = padding + (item.x / maxX) * chartWidth
      const y = height - padding - (item.y / maxY) * chartHeight
      
      ctx.fillStyle = getColor(index)
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, 2 * Math.PI)
      ctx.fill()
    })
  }

  const getColor = (index) => {
    const colors = [
      '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
      '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
    ]
    return colors[index % colors.length]
  }

  // Generate sample data if none provided
  const sampleData = chartData || [
    { label: 'Q1', value: 100 },
    { label: 'Q2', value: 150 },
    { label: 'Q3', value: 120 },
    { label: 'Q4', value: 180 }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4"
    >
      {title && (
        <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3 text-center">
          {title}
        </h4>
      )}
      <div className="w-full h-64 relative">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </div>
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
        {chartType} - Interactive Chart
      </div>
    </motion.div>
  )
}

export default ChartRenderer





