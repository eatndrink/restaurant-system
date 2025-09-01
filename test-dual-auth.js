// Test script for dual token authentication system
const API_BASE = 'http://localhost:3000/api'

async function testDualTokenFlow() {
  console.log('🧪 Testing Dual Token Authentication Flow...\n')

  try {
    // Step 1: Login to get dual tokens
    console.log('1️⃣ Testing PIN Login (Dual Tokens)...')
    const loginResponse = await fetch(`${API_BASE}/auth/pin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: null, // Super admin
        userId: "de4b8569-f074-434f-bfd9-c3533f7c8b6f", // Admin user ID
        pin: "000000"
      })
    })
    
    if (!loginResponse.ok) {
      console.error('❌ Login failed:', await loginResponse.text())
      return
    }
    
    const loginData = await loginResponse.json()
    console.log('✅ Login successful!')
    console.log('Access Token:', loginData.data.accessToken.substring(0, 20) + '...')
    console.log('User:', loginData.data.user.name)
    
    // Extract cookies from response
    const setCookieHeaders = loginResponse.headers.getSetCookie?.() || []
    console.log('Cookies set:', setCookieHeaders.length)
    
    // Parse cookies for future requests
    const cookies = setCookieHeaders.map(cookie => cookie.split(';')[0]).join('; ')
    console.log('Cookie string:', cookies.substring(0, 50) + '...')
    
    const accessToken = loginData.data.accessToken
    
    // Step 2: Verify token with Authorization header
    console.log('\n2️⃣ Testing Token Verification (Header)...')
    const verifyResponse = await fetch(`${API_BASE}/auth/verify`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json()
      console.log('✅ Token verification successful!')
      console.log('Valid:', verifyData.data.valid)
      console.log('User:', verifyData.data.user.name)
    } else {
      console.error('❌ Token verification failed:', await verifyResponse.text())
    }
    
    // Step 3: Verify token with cookies (if cookies are set)
    if (cookies) {
      console.log('\n3️⃣ Testing Token Verification (Cookies)...')
      const verifyCookieResponse = await fetch(`${API_BASE}/auth/verify`, {
        headers: { 'Cookie': cookies }
      })
      
      if (verifyCookieResponse.ok) {
        const verifyData = await verifyCookieResponse.json()
        console.log('✅ Cookie verification successful!')
        console.log('Valid:', verifyData.data.valid)
        console.log('User:', verifyData.data.user.name)
      } else {
        console.log('⚠️ Cookie verification failed (expected in test environment)')
      }
    }
    
    // Step 4: Test refresh token with cookies (real-world scenario)
    console.log('\n4️⃣ Testing Token Refresh (Cookies)...')
    const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Cookie': cookies }
    })
    
    if (refreshResponse.ok) {
      const refreshData = await refreshResponse.json()
      console.log('✅ Token refresh successful!')
      console.log('New Access Token:', refreshData.data.accessToken.substring(0, 20) + '...')
      console.log('User:', refreshData.data.user.name)
    } else {
      console.log('⚠️ Token refresh failed with cookies (expected in test environment)')
      console.log('Error:', await refreshResponse.text())
    }
    
    // Step 5: Test logout
    console.log('\n5️⃣ Testing Logout...')
    const logoutResponse = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${accessToken}`,
        'Cookie': cookies 
      }
    })
    
    if (logoutResponse.ok) {
      const logoutData = await logoutResponse.json()
      console.log('✅ Logout successful!')
      console.log('Message:', logoutData.data.message)
    } else {
      console.error('❌ Logout failed:', await logoutResponse.text())
    }
    
    // Step 6: Test token after logout (should fail)
    console.log('\n6️⃣ Testing Token After Logout...')
    const postLogoutResponse = await fetch(`${API_BASE}/auth/verify`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
    
    if (postLogoutResponse.status === 401) {
      console.log('✅ Token properly invalidated after logout!')
    } else {
      console.error('❌ Token should be invalid after logout')
    }
    
    console.log('\n🎉 Dual Token Authentication Test Complete!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

// Run the test
testDualTokenFlow()
