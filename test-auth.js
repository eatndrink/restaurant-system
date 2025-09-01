// Simple test script to verify our auth endpoints work
const API_BASE = 'http://localhost:3001/api'

async function testAuthFlow() {
  console.log('🧪 Testing Authentication Flow...\n')

  try {
    // Step 1: Login to get a token
    console.log('1️⃣ Testing PIN Login...')
    const loginResponse = await fetch(`${API_BASE}/auth/pin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: null, // Super admin
        userId: "42b27861-53d6-40f0-a0f4-b6656c006187", // Admin user ID
        pin: "000000"
      })
    })
    
    if (!loginResponse.ok) {
      console.error('❌ Login failed:', await loginResponse.text())
      return
    }
    
    const loginData = await loginResponse.json()
    console.log('✅ Login successful!')
    console.log('Token:', loginData.data.token.substring(0, 20) + '...')
    console.log('User:', loginData.data.user.name)
    
    const token = loginData.data.token
    
    // Step 2: Verify token
    console.log('\n2️⃣ Testing Token Verification...')
    const verifyResponse = await fetch(`${API_BASE}/auth/verify`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json()
      console.log('✅ Token verification successful!')
      console.log('Valid:', verifyData.data.valid)
      console.log('User:', verifyData.data.user.name)
    } else {
      console.error('❌ Token verification failed:', await verifyResponse.text())
    }
    
    // Step 3: Refresh token
    console.log('\n3️⃣ Testing Token Refresh...')
    const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    if (refreshResponse.ok) {
      const refreshData = await refreshResponse.json()
      console.log('✅ Token refresh successful!')
      console.log('New Token:', refreshData.data.token.substring(0, 20) + '...')
      console.log('User:', refreshData.data.user.name)
    } else {
      console.error('❌ Token refresh failed:', await refreshResponse.text())
    }
    
    // Step 4: Test with invalid token
    console.log('\n4️⃣ Testing Invalid Token...')
    const invalidResponse = await fetch(`${API_BASE}/auth/verify`, {
      headers: { 'Authorization': `Bearer invalid-token` }
    })
    
    if (invalidResponse.status === 401) {
      console.log('✅ Invalid token properly rejected!')
    } else {
      console.error('❌ Invalid token should be rejected')
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

// Run the test
testAuthFlow()
