import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Textarea } from './ui/textarea'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Separator } from './ui/separator'
import { 
  Database, 
  Play, 
  Code, 
  Filter, 
  SortAsc, 
  Pagination,
  BarChart3,
  Users,
  Calendar,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'

const SQLQueryBuilder = () => {
  const [activeTab, setActiveTab] = useState('generate')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [commonColumns, setCommonColumns] = useState({})
  
  // Generate Query State
  const [generateForm, setGenerateForm] = useState({
    tableName: '',
    columns: ['*'],
    dbType: 'oracle',
    filters: {},
    sorting: {},
    pagination: {}
  })
  
  // Analytical Query State
  const [analyticalForm, setAnalyticalForm] = useState({
    type: 'count',
    tableName: '',
    column: '',
    dbType: 'oracle',
    limit: 10,
    startDate: '',
    endDate: '',
    dateColumn: 'created_at'
  })
  
  // Business Query State
  const [businessForm, setBusinessForm] = useState({
    type: 'active',
    tableName: '',
    status: '',
    valueColumn: '',
    limit: 10,
    dbType: 'oracle',
    dateColumn: 'created_at'
  })

  // Load common columns on component mount
  useEffect(() => {
    loadCommonColumns()
  }, [])

  const loadCommonColumns = async () => {
    try {
      const response = await fetch('/api/sql/columns')
      const data = await response.json()
      if (data.success) {
        setCommonColumns(data.data.columns)
      }
    } catch (err) {
      console.error('Failed to load common columns:', err)
    }
  }

  const handleGenerateQuery = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/sql/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generateForm)
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResult(data.data)
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Failed to generate query: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyticalQuery = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/sql/analytical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(analyticalForm)
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResult(data.data)
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Failed to generate analytical query: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleBusinessQuery = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/sql/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(businessForm)
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResult(data.data)
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Failed to generate business query: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const executeQuery = async () => {
    if (!result?.query) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/sql/execute-generated', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: result.query,
          description: 'Generated query execution',
          dbType: generateForm.dbType
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResult(prev => ({
          ...prev,
          executionResult: data.data
        }))
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Failed to execute query: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const addFilter = () => {
    setGenerateForm(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [`filter_${Date.now()}`]: { column: '', operator: '=', value: '' }
      }
    }))
  }

  const removeFilter = (key) => {
    setGenerateForm(prev => {
      const newFilters = { ...prev.filters }
      delete newFilters[key]
      return { ...prev, filters: newFilters }
    })
  }

  const updateFilter = (key, field, value) => {
    setGenerateForm(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: {
          ...prev.filters[key],
          [field]: value
        }
      }
    }))
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">SQL Query Builder</h1>
        <p className="text-muted-foreground">
          Generate dynamic SQL queries using common database columns
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate" className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            Generate Query
          </TabsTrigger>
          <TabsTrigger value="analytical" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytical
          </TabsTrigger>
          <TabsTrigger value="business" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Business
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Generate Custom Query
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tableName">Table Name</Label>
                  <Input
                    id="tableName"
                    placeholder="Enter table name"
                    value={generateForm.tableName}
                    onChange={(e) => setGenerateForm(prev => ({ ...prev, tableName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dbType">Database Type</Label>
                  <Select
                    value={generateForm.dbType}
                    onValueChange={(value) => setGenerateForm(prev => ({ ...prev, dbType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oracle">Oracle</SelectItem>
                      <SelectItem value="mysql">MySQL</SelectItem>
                      <SelectItem value="postgresql">PostgreSQL</SelectItem>
                      <SelectItem value="sqlserver">SQL Server</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Columns</Label>
                <Input
                  placeholder="Enter columns (comma-separated) or use * for all"
                  value={Array.isArray(generateForm.columns) ? generateForm.columns.join(', ') : generateForm.columns}
                  onChange={(e) => setGenerateForm(prev => ({ 
                    ...prev, 
                    columns: e.target.value.split(',').map(col => col.trim()).filter(col => col)
                  }))}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Filters</Label>
                  <Button variant="outline" size="sm" onClick={addFilter}>
                    <Filter className="h-4 w-4 mr-2" />
                    Add Filter
                  </Button>
                </div>
                
                {Object.entries(generateForm.filters).map(([key, filter]) => (
                  <div key={key} className="flex items-center gap-2 p-3 border rounded-lg">
                    <Select
                      value={filter.column}
                      onValueChange={(value) => updateFilter(key, 'column', value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Column" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(commonColumns).map(([key, value]) => (
                          <SelectItem key={key} value={value}>{key}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select
                      value={filter.operator}
                      onValueChange={(value) => updateFilter(key, 'operator', value)}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="=">=</SelectItem>
                        <SelectItem value="LIKE">LIKE</SelectItem>
                        <SelectItem value="GT">></SelectItem>
                        <SelectItem value="LT"><</SelectItem>
                        <SelectItem value="GTE">>=</SelectItem>
                        <SelectItem value="LTE"><=</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Input
                      placeholder="Value"
                      value={filter.value}
                      onChange={(e) => updateFilter(key, 'value', e.target.value)}
                      className="flex-1"
                    />
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFilter(key)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Sort By</Label>
                  <div className="flex gap-2">
                    <Select
                      value={Object.keys(generateForm.sorting)[0] || ''}
                      onValueChange={(value) => setGenerateForm(prev => ({ 
                        ...prev, 
                        sorting: value ? { [value]: 'ASC' } : {} 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Column" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(commonColumns).map(([key, value]) => (
                          <SelectItem key={key} value={value}>{key}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={Object.values(generateForm.sorting)[0] || 'ASC'}
                      onValueChange={(value) => {
                        const column = Object.keys(generateForm.sorting)[0]
                        if (column) {
                          setGenerateForm(prev => ({ 
                            ...prev, 
                            sorting: { [column]: value } 
                          }))
                        }
                      }}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ASC">ASC</SelectItem>
                        <SelectItem value="DESC">DESC</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Limit</Label>
                  <Input
                    type="number"
                    placeholder="Number of rows"
                    value={generateForm.pagination.limit || ''}
                    onChange={(e) => setGenerateForm(prev => ({ 
                      ...prev, 
                      pagination: { ...prev.pagination, limit: parseInt(e.target.value) || undefined }
                    }))}
                  />
                </div>
              </div>

              <Button 
                onClick={handleGenerateQuery} 
                disabled={loading || !generateForm.tableName}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Code className="h-4 w-4 mr-2" />
                )}
                Generate Query
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytical" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Analytical Queries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="analyticalType">Query Type</Label>
                  <Select
                    value={analyticalForm.type}
                    onValueChange={(value) => setAnalyticalForm(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="count">Count Records</SelectItem>
                      <SelectItem value="distinct">Distinct Values</SelectItem>
                      <SelectItem value="summary">Summary Statistics</SelectItem>
                      <SelectItem value="recent">Recent Records</SelectItem>
                      <SelectItem value="dateRange">Date Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="analyticalTable">Table Name</Label>
                  <Input
                    id="analyticalTable"
                    placeholder="Enter table name"
                    value={analyticalForm.tableName}
                    onChange={(e) => setAnalyticalForm(prev => ({ ...prev, tableName: e.target.value }))}
                  />
                </div>
              </div>

              {analyticalForm.type === 'distinct' && (
                <div className="space-y-2">
                  <Label htmlFor="analyticalColumn">Column</Label>
                  <Select
                    value={analyticalForm.column}
                    onValueChange={(value) => setAnalyticalForm(prev => ({ ...prev, column: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select column" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(commonColumns).map(([key, value]) => (
                        <SelectItem key={key} value={value}>{key}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {analyticalForm.type === 'summary' && (
                <div className="space-y-2">
                  <Label htmlFor="summaryColumn">Numeric Column</Label>
                  <Select
                    value={analyticalForm.column}
                    onValueChange={(value) => setAnalyticalForm(prev => ({ ...prev, column: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select numeric column" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(commonColumns).filter(([key]) => 
                        ['AMOUNT', 'PRICE', 'COST', 'VALUE', 'SALARY', 'REVENUE', 'PROFIT', 'QUANTITY', 'COUNT', 'TOTAL', 'NUMBER'].includes(key)
                      ).map(([key, value]) => (
                        <SelectItem key={key} value={value}>{key}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {(analyticalForm.type === 'recent' || analyticalForm.type === 'dateRange') && (
                <div className="space-y-2">
                  <Label htmlFor="dateColumn">Date Column</Label>
                  <Select
                    value={analyticalForm.dateColumn}
                    onValueChange={(value) => setAnalyticalForm(prev => ({ ...prev, dateColumn: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(commonColumns).filter(([key]) => 
                        ['CREATED_AT', 'UPDATED_AT', 'DATE', 'START_DATE', 'END_DATE', 'DUE_DATE', 'EXPIRY_DATE'].includes(key)
                      ).map(([key, value]) => (
                        <SelectItem key={key} value={value}>{key}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {analyticalForm.type === 'dateRange' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={analyticalForm.startDate}
                      onChange={(e) => setAnalyticalForm(prev => ({ ...prev, startDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={analyticalForm.endDate}
                      onChange={(e) => setAnalyticalForm(prev => ({ ...prev, endDate: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              <Button 
                onClick={handleAnalyticalQuery} 
                disabled={loading || !analyticalForm.tableName}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <BarChart3 className="h-4 w-4 mr-2" />
                )}
                Generate Analytical Query
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Business Queries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="businessType">Query Type</Label>
                  <Select
                    value={businessForm.type}
                    onValueChange={(value) => setBusinessForm(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active Records</SelectItem>
                      <SelectItem value="byStatus">By Status</SelectItem>
                      <SelectItem value="today">Today's Records</SelectItem>
                      <SelectItem value="topByValue">Top by Value</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessTable">Table Name</Label>
                  <Input
                    id="businessTable"
                    placeholder="Enter table name"
                    value={businessForm.tableName}
                    onChange={(e) => setBusinessForm(prev => ({ ...prev, tableName: e.target.value }))}
                  />
                </div>
              </div>

              {businessForm.type === 'byStatus' && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Input
                    id="status"
                    placeholder="Enter status value"
                    value={businessForm.status}
                    onChange={(e) => setBusinessForm(prev => ({ ...prev, status: e.target.value }))}
                  />
                </div>
              )}

              {businessForm.type === 'topByValue' && (
                <div className="space-y-2">
                  <Label htmlFor="valueColumn">Value Column</Label>
                  <Select
                    value={businessForm.valueColumn}
                    onValueChange={(value) => setBusinessForm(prev => ({ ...prev, valueColumn: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select value column" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(commonColumns).filter(([key]) => 
                        ['AMOUNT', 'PRICE', 'COST', 'VALUE', 'SALARY', 'REVENUE', 'PROFIT', 'QUANTITY', 'COUNT', 'TOTAL', 'NUMBER'].includes(key)
                      ).map(([key, value]) => (
                        <SelectItem key={key} value={value}>{key}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="limit">Limit</Label>
                <Input
                  id="limit"
                  type="number"
                  placeholder="Number of records"
                  value={businessForm.limit}
                  onChange={(e) => setBusinessForm(prev => ({ ...prev, limit: parseInt(e.target.value) || 10 }))}
                />
              </div>

              <Button 
                onClick={handleBusinessQuery} 
                disabled={loading || !businessForm.tableName}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <TrendingUp className="h-4 w-4 mr-2" />
                )}
                Generate Business Query
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results Section */}
      {(result || error) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {error ? (
                <AlertCircle className="h-5 w-5 text-red-500" />
              ) : (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
              {error ? 'Error' : 'Query Result'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800">{error}</p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Generated SQL Query</Label>
                  <Textarea
                    value={result.query}
                    readOnly
                    className="font-mono text-sm"
                    rows={8}
                  />
                </div>

                {result.metadata && (
                  <div className="space-y-2">
                    <Label>Query Metadata</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <Badge variant="outline">
                        Table: {result.metadata.tableName}
                      </Badge>
                      <Badge variant="outline">
                        DB: {result.metadata.dbType}
                      </Badge>
                      <Badge variant="outline">
                        Complexity: {result.metadata.estimatedComplexity}/10
                      </Badge>
                      <Badge variant="outline">
                        Columns: {result.metadata.columns?.length || 0}
                      </Badge>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={executeQuery} disabled={loading}>
                    {loading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Execute Query
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => navigator.clipboard.writeText(result.query)}
                  >
                    Copy Query
                  </Button>
                </div>

                {result.executionResult && (
                  <div className="space-y-2">
                    <Label>Execution Result</Label>
                    <div className="p-4 bg-gray-50 border rounded-lg">
                      <pre className="text-sm overflow-auto">
                        {JSON.stringify(result.executionResult, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default SQLQueryBuilder



