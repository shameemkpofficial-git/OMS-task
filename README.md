# Order Management System (OMS) - Offline-First

A React Native/Expo application with offline-first functionality for managing orders. Orders are stored locally and automatically synced to a backend server when online.

## Features

- ✅ **Create Orders** - Add orders with items and amounts
- 📱 **Offline Support** - Works without internet connection
- 🔄 **Auto Sync** - Automatically syncs pending orders when online
- 📊 **Sync Status** - Visual indicators for order sync status (Pending/Synced/Failed)
- 💾 **Local Storage** - Uses AsyncStorage for persistent data
- 🌐 **Network Detection** - Monitors connectivity and adapts behavior
- 🎨 **Modern UI** - Clean, iOS-inspired design

## Tech Stack

### Frontend
- React Native (Expo)
- TypeScript
- AsyncStorage (offline persistence)
- Expo Network (connectivity detection)

### Backend
- Express.js
- In-memory storage
- CORS enabled

## Setup Instructions

### 1. Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd server
npm install
```

### 2. Start the Backend Server

```bash
cd server
npm start
```

The server will run on `http://localhost:3000`

### 3. Start the Expo App

In a new terminal, from the root directory:

```bash
npx expo start
```

Then choose your platform:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Press `w` for web
- Scan QR code with Expo Go app

## Usage

### Creating Orders

1. Navigate to the **Orders** tab
2. Tap the **+** button
3. Add items with quantities
4. Enter total amount
5. Tap **Create Order**

### Offline Mode

- Orders created while offline are stored locally
- Status shows as **Pending**
- Orders automatically sync when connection is restored
- Manual sync available via sync button

### Sync Status Indicators

- 🟠 **Pending** - Waiting to sync
- 🟢 **Synced** - Successfully uploaded to server
- 🔴 **Failed** - Sync failed (will retry)

## API Endpoints

- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create single order
- `POST /api/orders/batch` - Batch sync orders
- `DELETE /api/orders/:id` - Delete order
- `GET /health` - Health check

## Project Structure

```
OMS/
├── app/
│   └── (tabs)/
│       ├── orders.tsx          # Main orders screen
│       ├── index.tsx           # Home screen
│       └── explore.tsx         # Explore screen
├── components/
│   ├── OrderList.tsx           # Order list component
│   └── CreateOrderForm.tsx     # Order creation form
├── services/
│   └── orderService.ts         # Order management logic
└── server/
    ├── server.js               # Express backend
    └── package.json
```

## Testing Offline Functionality

### iOS Simulator
1. Open Settings app
2. Toggle Airplane Mode

### Android Emulator
1. Swipe down from top
2. Toggle Airplane Mode

### Physical Device
- Enable Airplane Mode
- Or disable WiFi/Mobile Data

## Development

### Backend Development Mode

```bash
cd server
npm run dev  # Uses nodemon for auto-reload
```

### Clear All Data

To reset the app data during development, you can clear AsyncStorage from the app or restart the backend server.

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [Express.js](https://expressjs.com/)
# OMS-task
