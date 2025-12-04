import { useState, useEffect, useMemo } from 'react'
import Papa from 'papaparse'
import './DrugOverdoseData.css'

function DrugOverdoseData() {
  console.log('DrugOverdoseData component rendering')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })

  // Filter states
  const [yearFilter, setYearFilter] = useState('')
  const [panelFilter, setPanelFilter] = useState('')
  const [stubLabelFilter, setStubLabelFilter] = useState('')
  const [ageFilter, setAgeFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading CSV data...')
        const csvPath = '/Drug_overdose_death_rates__by_drug_type__sex__age__race__and_Hispanic_origin__United_States.csv'
        console.log('Fetching from:', csvPath)

        const response = await fetch(csvPath)

        if (!response.ok) {
          console.error('Fetch failed:', response.status, response.statusText)
          throw new Error(`Failed to load CSV: ${response.status} ${response.statusText}`)
        }

        const text = await response.text()
        console.log('CSV loaded, length:', text.length)

        Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            console.log('CSV parsed successfully, rows:', results.data.length)
            if (results.errors && results.errors.length > 0) {
              console.warn('CSV parsing warnings:', results.errors)
            }
            const filteredData = results.data.filter(row => row.YEAR)
            console.log('Filtered data rows:', filteredData.length)
            setData(filteredData)
            setLoading(false)
          },
          error: (error) => {
            console.error('CSV parsing error:', error)
            setError(error.message)
            setLoading(false)
          }
        })
      } catch (err) {
        console.error('Error loading data:', err)
        setError(err.message)
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Get unique values for filters
  const uniqueValues = useMemo(() => {
    if (data.length === 0) return { years: [], panels: [], stubLabels: [], ages: [] }

    const years = [...new Set(data.map(row => row.YEAR).filter(Boolean))].sort()
    const panels = [...new Set(data.map(row => row.PANEL).filter(Boolean))].sort()
    const stubLabels = [...new Set(data.map(row => row.STUB_LABEL).filter(Boolean))].sort()
    const ages = [...new Set(data.map(row => row.AGE).filter(Boolean))].sort()

    return { years, panels, stubLabels, ages }
  }, [data])

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = data.filter(row => {
      const matchesYear = !yearFilter || row.YEAR === yearFilter
      const matchesPanel = !panelFilter || row.PANEL === panelFilter
      const matchesStubLabel = !stubLabelFilter || row.STUB_LABEL === stubLabelFilter
      const matchesAge = !ageFilter || row.AGE === ageFilter
      const matchesSearch = !searchTerm ||
        Object.values(row).some(val =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )

      return matchesYear && matchesPanel && matchesStubLabel && matchesAge && matchesSearch
    })

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key] || ''
        const bVal = b[sortConfig.key] || ''

        // Try to parse as number
        const aNum = parseFloat(aVal)
        const bNum = parseFloat(bVal)

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum
        }

        // String comparison
        const comparison = String(aVal).localeCompare(String(bVal))
        return sortConfig.direction === 'asc' ? comparison : -comparison
      })
    }

    return filtered
  }, [data, yearFilter, panelFilter, stubLabelFilter, ageFilter, searchTerm, sortConfig])

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const clearFilters = () => {
    setYearFilter('')
    setPanelFilter('')
    setStubLabelFilter('')
    setAgeFilter('')
    setSearchTerm('')
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <p>Error loading data: {error}</p>
      </div>
    )
  }

  return (
    <div className="drug-overdose-container">
      <header className="header">
        <h1>Drug Overdose Death Rates</h1>
        <p className="subtitle">United States - By Drug Type, Sex, Age, Race, and Hispanic Origin</p>
      </header>

      <div className="filters-section">
        <div className="filters-grid">
          <div className="filter-group">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              type="text"
              placeholder="Search all fields..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="year">Year</label>
            <select
              id="year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="">All Years</option>
              {uniqueValues.years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="panel">Drug Type</label>
            <select
              id="panel"
              value={panelFilter}
              onChange={(e) => setPanelFilter(e.target.value)}
            >
              <option value="">All Types</option>
              {uniqueValues.panels.map(panel => (
                <option key={panel} value={panel}>{panel}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="stubLabel">Demographic</label>
            <select
              id="stubLabel"
              value={stubLabelFilter}
              onChange={(e) => setStubLabelFilter(e.target.value)}
            >
              <option value="">All Demographics</option>
              {uniqueValues.stubLabels.map(label => (
                <option key={label} value={label}>{label}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="age">Age Group</label>
            <select
              id="age"
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value)}
            >
              <option value="">All Ages</option>
              {uniqueValues.ages.map(age => (
                <option key={age} value={age}>{age}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          </div>
        </div>

        <div className="results-info">
          <p>Showing {filteredAndSortedData.length.toLocaleString()} of {data.length.toLocaleString()} records</p>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('YEAR')} className="sortable">
                Year {sortConfig.key === 'YEAR' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('PANEL')} className="sortable">
                Drug Type {sortConfig.key === 'PANEL' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('STUB_LABEL')} className="sortable">
                Demographic {sortConfig.key === 'STUB_LABEL' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('AGE')} className="sortable">
                Age Group {sortConfig.key === 'AGE' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('UNIT')} className="sortable">
                Unit {sortConfig.key === 'UNIT' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('ESTIMATE')} className="sortable">
                Death Rate {sortConfig.key === 'ESTIMATE' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th>Flag</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedData.slice(0, 1000).map((row, index) => (
              <tr key={index}>
                <td>{row.YEAR}</td>
                <td>{row.PANEL}</td>
                <td>{row.STUB_LABEL}</td>
                <td>{row.AGE}</td>
                <td className="unit-cell">{row.UNIT}</td>
                <td className="estimate-cell">
                  {row.ESTIMATE ? parseFloat(row.ESTIMATE).toFixed(1) : '-'}
                </td>
                <td>{row.FLAG || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredAndSortedData.length > 1000 && (
          <div className="table-footer">
            <p>Showing first 1,000 results. Use filters to narrow down results.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DrugOverdoseData

