# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Start the Backend Server

Open a terminal and run:

```bash
cd server
npm start
```

You should see:
```
🚀 Server running on http://localhost:3000
📡 API endpoints:
   GET    /api/orders
   POST   /api/orders
   POST   /api/orders/batch
   DELETE /api/orders/:id
```

**Keep this terminal running!**

---

### Step 2: Start the Expo App

Open a **new terminal** (keep the server running) and run:

```bash
npx expo start
```

---

### Step 3: Open the App

Choose your platform:

- **iOS Simulator**: Press `i`
- **Android Emulator**: Press `a`
- **Web Browser**: Press `w`
- **Physical Device**: Scan QR code with Expo Go app

---

## 📱 Using the App

### Navigate to Orders Tab
- Look for the **Orders** tab at the bottom
- Tap to open the order management screen

### Create Your First Order

1. Tap the **+** button (top right)
2. Add items:
   - Enter item name
   - Set quantity
   - Tap "Add Item" for more items
3. Enter total amount (e.g., 99.99)
4. Tap "Create Order"

### Test Offline Mode

#### On iOS Simulator:
1. Open Settings app in simulator
2. Toggle Airplane Mode ON
3. Create an order - it will show as "Pending"
4. Toggle Airplane Mode OFF
5. Watch it automatically sync! ✅

#### On Android Emulator:
1. Swipe down from top
2. Toggle Airplane Mode ON
3. Create an order - it will show as "Pending"
4. Toggle Airplane Mode OFF
5. Watch it automatically sync! ✅

---

## 🎯 What to Look For

### Status Indicators

- 🟢 **Green Badge (Synced)** - Order successfully saved to server
- 🟠 **Orange Badge (Pending)** - Order waiting to sync
- 🔴 **Red Badge (Failed)** - Sync failed, will retry

### Online/Offline Indicator

- Top of screen shows current connection status
- **Online** (green) - Connected to server
- **Offline** (orange) - No connection

### Auto-Sync

- App checks connection every 5 seconds
- Automatically syncs pending orders when online
- Shows success notification after sync

---

## 🔧 Troubleshooting

### Backend not starting?
```bash
cd server
rm -rf node_modules
npm install
npm start
```

### Expo not starting?
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

### Can't connect to server from device?

If using a physical device, update the API URL in `services/orderService.ts`:

```typescript
// Change from:
const API_URL = 'http://localhost:3000/api';

// To your computer's IP:
const API_URL = 'http://192.168.1.XXX:3000/api';
```

Find your IP:
- **Mac**: System Preferences → Network
- **Windows**: `ipconfig` in terminal
- **Linux**: `ifconfig` in terminal

---

## 🎉 You're All Set!

The app is now running with full offline support. Try creating orders both online and offline to see the sync magic in action!
