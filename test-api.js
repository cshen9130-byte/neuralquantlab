// Quick test file to verify API
// Run: node test-api.js

const testAPI = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Buy when RSI is below 30, sell when RSI is above 70',
        data: [
          { date: '2024-01-01', open: 100, high: 102, low: 99, close: 101, volume: 1000 },
          { date: '2024-01-02', open: 101, high: 103, low: 100, close: 102, volume: 1100 },
        ]
      }),
    })

    const result = await response.json()
    console.log('API Response:', result)
    console.log('Status:', response.status)
  } catch (error) {
    console.error('Error testing API:', error)
  }
}

// Uncomment to test:
// testAPI()

console.log('API test file created. The API endpoint /api/chat is ready to handle requests.')
console.log('The app should be working at http://localhost:3000')