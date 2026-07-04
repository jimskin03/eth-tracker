import { useState, useEffect } from 'react'
import axios from 'axios'
import './index.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

function App() {
  const [price, setPrice] = useState(null)
  const [currency, setCurrency] = useState('USD')
  const [currencies, setCurrencies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [timestamp, setTimestamp] = useState(null)

  // Fetch available currencies on mount
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await axios.get(`${API_URL}/currencies`)
        setCurrencies(response.data.currencies)
      } catch (err) {
        console.error('Error fetching currencies:', err)
      }
    }
    fetchCurrencies()
  }, [])

  // Fetch price when currency changes
  useEffect(() => {
    fetchPrice()
  }, [currency])

  // Fetch ETH price
  const fetchPrice = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`${API_URL}/eth/price`, {
        params: { currency }
      })
      setPrice(response.data.price)
      setTimestamp(new Date().toLocaleTimeString())
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch price. Make sure backend is running.')
      console.error('Error fetching price:', err)
    } finally {
      setLoading(false)
    }
  }

  // Format price with commas
  const formatPrice = (num) => {
    if (!num) return '0.00'
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1 className="title">💎 ETH Price Tracker</h1>
          <p className="subtitle">Real-time Ethereum prices</p>
        </div>

        {price !== null && (
          <div className="price-section">
            <p className="label">Current Price</p>
            <p className="price">{formatPrice(price)}</p>
            <p className="currency">{currency}</p>
            <p className="timestamp">Last updated: {timestamp}</p>
          </div>
        )}

        {!price && !error && !loading && (
          <div className="price-section">
            <p className="label">Click the button below to get started</p>
          </div>
        )}

        <div className="currency-selector">
          <label className="currency-label">Select Currency</label>
          <select 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value)}
            disabled={loading}
          >
            {currencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="error">
            ⚠️ {error}
          </div>
        )}

        <div className="button-group">
          <button 
            className="btn-primary" 
            onClick={fetchPrice}
            disabled={loading}
          >
            {loading ? '🔄 Loading...' : '🔄 Refresh'}
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => setCurrency(currency === 'USD' ? 'EUR' : 'USD')}
            disabled={loading}
          >
            💱 Quick Switch
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
