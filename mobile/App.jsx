import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function App() {
  const [price, setPrice] = useState(null);
  const [currency, setCurrency] = useState('USD');
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timestamp, setTimestamp] = useState(null);

  // Fetch available currencies on mount
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await axios.get(`${API_URL}/currencies`);
        setCurrencies(response.data.currencies);
      } catch (err) {
        console.error('Error fetching currencies:', err);
      }
    };
    fetchCurrencies();
  }, []);

  // Fetch price when currency changes
  useEffect(() => {
    fetchPrice();
  }, [currency]);

  // Fetch ETH price
  const fetchPrice = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/eth/price`, {
        params: { currency }
      });
      setPrice(response.data.price);
      setTimestamp(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch price. Make sure backend is running.');
      console.error('Error fetching price:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format price with commas
  const formatPrice = (num) => {
    if (!num) return '0.00';
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const quickSwitchCurrency = () => {
    setCurrency(currency === 'USD' ? 'EUR' : 'USD');
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>💎 ETH Price Tracker</Text>
          <Text style={styles.subtitle}>Real-time Ethereum prices</Text>
        </View>

        {price !== null && (
          <View style={styles.priceSection}>
            <Text style={styles.label}>CURRENT PRICE</Text>
            <Text style={styles.price}>{formatPrice(price)}</Text>
            <Text style={styles.currencyText}>{currency}</Text>
            <Text style={styles.timestamp}>Last updated: {timestamp}</Text>
          </View>
        )}

        {!price && !error && !loading && (
          <View style={styles.priceSection}>
            <Text style={styles.label}>Click the button below to get started</Text>
          </View>
        )}

        <View style={styles.currencySelector}>
          <Text style={styles.currencyLabel}>SELECT CURRENCY</Text>
          <View style={styles.currencyButtonsContainer}>
            {currencies.slice(0, 6).map(curr => (
              <TouchableOpacity
                key={curr}
                style={[
                  styles.currencyButton,
                  currency === curr && styles.currencyButtonActive
                ]}
                onPress={() => setCurrency(curr)}
                disabled={loading}
              >
                <Text style={[
                  styles.currencyButtonText,
                  currency === curr && styles.currencyButtonTextActive
                ]}>
                  {curr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {error && (
          <View style={styles.error}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.buttonPrimary, loading && styles.buttonDisabled]}
            onPress={fetchPrice}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>🔄 Refresh</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonSecondary, loading && styles.buttonDisabled]}
            onPress={quickSwitchCurrency}
            disabled={loading}
          >
            <Text style={styles.buttonTextSecondary}>💱 Switch</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
    paddingTop: 20,
    paddingBottom: 20
  },
  card: {
    marginHorizontal: 20,
    paddingVertical: 40,
    paddingHorizontal: 25,
    backgroundColor: 'white',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10
  },
  header: {
    marginBottom: 30,
    alignItems: 'center'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  subtitle: {
    fontSize: 14,
    color: '#888'
  },
  priceSection: {
    marginVertical: 40,
    alignItems: 'center'
  },
  label: {
    fontSize: 12,
    color: '#999',
    letterSpacing: 1,
    marginBottom: 10
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 10
  },
  currencyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20
  },
  timestamp: {
    fontSize: 12,
    color: '#bbb',
    marginTop: 10
  },
  currencySelector: {
    marginVertical: 30
  },
  currencyLabel: {
    fontSize: 12,
    color: '#999',
    letterSpacing: 1,
    marginBottom: 15,
    textAlign: 'center'
  },
  currencyButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10
  },
  currencyButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: '#eee',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    width: '30%'
  },
  currencyButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea'
  },
  currencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center'
  },
  currencyButtonTextActive: {
    color: 'white'
  },
  error: {
    backgroundColor: '#fee',
    borderLeftWidth: 4,
    borderLeftColor: '#c33',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginTop: 20
  },
  errorText: {
    color: '#c33',
    fontSize: 14
  },
  buttonGroup: {
    marginTop: 30,
    flexDirection: 'row',
    gap: 10
  },
  buttonPrimary: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: '#667eea',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonSecondary: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white'
  },
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  buttonDisabled: {
    opacity: 0.6
  }
});
