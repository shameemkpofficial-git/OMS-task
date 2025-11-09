# Network Setup Guide

## Fixing "Network request failed" Error

The error occurs because mobile devices/simulators can't connect to `localhost`. Here's how to fix it:

---

## Option 1: iOS Simulator (Recommended for Mac)

`localhost` should work on iOS Simulator. If you're getting network errors:

1. **Make sure the server is running:**
   ```bash
   cd server
   npm start
   ```

2. **Check if port 3000 is accessible:**
   ```bash
   curl http://localhost:3000/health
   ```
   
   Should return: `{"status":"ok","timestamp":"..."}`

---

## Option 2: Android Emulator

Android Emulator uses a special IP to access the host machine.

**Update the API URL in `services/orderService.ts`:**

```typescript
// Change from:
const API_URL = 'http://localhost:3000/api';

// To:
const API_URL = 'http://10.0.2.2:3000/api';
```

---

## Option 3: Physical Device (iPhone/Android)

For physical devices, you need to use your computer's local IP address.

### Step 1: Find Your Computer's IP Address

**On Mac:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**On Windows:**
```bash
ipconfig
```

**On Linux:**
```bash
hostname -I
```

You'll get something like: `192.168.1.100`

### Step 2: Update API URL

**In `services/orderService.ts`:**

```typescript
// Replace with YOUR computer's IP
const API_URL = 'http://192.168.1.100:3000/api';
```

### Step 3: Ensure Same Network

- Your phone and computer must be on the **same WiFi network**
- Disable any firewall blocking port 3000

---

## Option 4: Expo Web

If running on web (`npx expo start` then press `w`):

`localhost` works fine! No changes needed.

---

## Testing the Connection

### 1. Check Server is Running

```bash
cd server
npm start
```

You should see:
```
🚀 Server running on http://localhost:3000
```

### 2. Test from Terminal

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test creating an order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test_order",
    "items": [{"name": "Test Item", "quantity": 1}],
    "amount": 10.00
  }'
```

### 3. Test from App

1. Create an order while **online**
2. Check the server logs - you should see:
   ```
   ✅ Order synced: order_xxxxx
   ```

---

## Current Configuration

**File:** `services/orderService.ts`  
**Line 21:**
```typescript
const API_URL = 'http://localhost:3000/api';
```

**Platform-specific recommendations:**

| Platform | API URL |
|----------|---------|
| iOS Simulator | `http://localhost:3000/api` ✅ |
| Android Emulator | `http://10.0.2.2:3000/api` |
| Physical Device | `http://YOUR_IP:3000/api` |
| Web Browser | `http://localhost:3000/api` ✅ |

---

## Quick Fix for Your Current Error

Since you're getting network errors, try this:

1. **Verify server is running:**
   ```bash
   lsof -i :3000
   ```

2. **If using iOS Simulator** (which you likely are):
   - Server should be accessible at `localhost`
   - Try restarting the Expo app: `r` in the terminal

3. **If using Android Emulator:**
   - Update API_URL to `http://10.0.2.2:3000/api`

4. **If using physical device:**
   - Find your IP: `ifconfig | grep "inet " | grep -v 127.0.0.1`
   - Update API_URL to `http://YOUR_IP:3000/api`
   - Ensure same WiFi network

---

## Troubleshooting

### Error: "Network request failed"
- ✅ Server is running
- ❌ Wrong API URL for your platform
- **Solution:** Update API_URL based on platform (see table above)

### Error: "ECONNREFUSED"
- ❌ Server is not running
- **Solution:** Start server with `cd server && npm start`

### Error: "Timeout"
- ❌ Firewall blocking connection
- ❌ Different WiFi networks
- **Solution:** Check firewall, ensure same network

---

## For Development

You can make the API URL dynamic:

```typescript
import { Platform } from 'react-native';

const getApiUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api';
  }
  // For iOS Simulator and Web
  return 'http://localhost:3000/api';
};

const API_URL = getApiUrl();
```

For physical devices, you'd still need to manually set your IP address.
