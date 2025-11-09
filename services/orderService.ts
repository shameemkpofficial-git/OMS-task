import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { Platform } from 'react-native';

export interface OrderItem {
  name: string;
  quantity?: number;
  price?: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  amount: number;
  createdAt: string;
  syncedAt?: string;
  status: 'pending' | 'synced' | 'failed';
}

// For iOS Simulator use localhost, for Android Emulator use 10.0.2.2
// For physical devices, replace with your computer's IP address (e.g., 'http://192.168.1.100:3000/api')

const getApiUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api'; // Android Emulator
  }
  return 'http://localhost:3000/api'; // iOS Simulator & Web
};

const API_URL = getApiUrl();
const STORAGE_KEY = '@orders';
const QUEUE_KEY = '@order_queue';

class OrderService {
  private syncInProgress = false;

  // Generate unique order ID
  generateOrderId(): string {
    return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check network connectivity
  async isOnline(): Promise<boolean> {
    try {
      const networkState = await Network.getNetworkStateAsync();
      return networkState.isConnected === true && networkState.isInternetReachable === true;
    } catch (error) {
      console.error('Error checking network:', error);
      return false;
    }
  }

  // Get all orders from local storage
  async getAllOrders(): Promise<Order[]> {
    try {
      const ordersJson = await AsyncStorage.getItem(STORAGE_KEY);
      return ordersJson ? JSON.parse(ordersJson) : [];
    } catch (error) {
      console.error('Error getting orders:', error);
      return [];
    }
  }

  // Save orders to local storage
  async saveOrders(orders: Order[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch (error) {
      console.error('Error saving orders:', error);
      throw error;
    }
  }

  // Get pending orders from queue
  async getPendingOrders(): Promise<Order[]> {
    try {
      const queueJson = await AsyncStorage.getItem(QUEUE_KEY);
      return queueJson ? JSON.parse(queueJson) : [];
    } catch (error) {
      console.error('Error getting pending orders:', error);
      return [];
    }
  }

  // Save pending orders to queue
  async savePendingOrders(orders: Order[]): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(orders));
    } catch (error) {
      console.error('Error saving pending orders:', error);
      throw error;
    }
  }

  // Create a new order
  async createOrder(items: OrderItem[], amount: number): Promise<Order> {
    const order: Order = {
      id: this.generateOrderId(),
      items,
      amount,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    // Save to local storage immediately
    const allOrders = await this.getAllOrders();
    allOrders.unshift(order);
    await this.saveOrders(allOrders);

    // Check if online
    const online = await this.isOnline();

    if (online) {
      // Try to sync immediately
      try {
        const syncedOrder = await this.syncOrderToServer(order);
        // Update local storage with synced order
        const updatedOrders = allOrders.map(o => 
          o.id === syncedOrder.id ? syncedOrder : o
        );
        await this.saveOrders(updatedOrders);
        return syncedOrder;
      } catch (error) {
        console.error('Failed to sync order immediately:', error);
        // Add to queue for later sync
        await this.addToQueue(order);
        return order;
      }
    } else {
      // Add to queue for later sync
      await this.addToQueue(order);
      return order;
    }
  }

  // Add order to sync queue
  async addToQueue(order: Order): Promise<void> {
    const queue = await this.getPendingOrders();
    queue.push(order);
    await this.savePendingOrders(queue);
  }

  // Sync a single order to server
  async syncOrderToServer(order: Order): Promise<Order> {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return {
      ...order,
      syncedAt: result.data.syncedAt,
      status: 'synced'
    };
  }

  // Sync all pending orders
  async syncPendingOrders(): Promise<{ success: number; failed: number }> {
    if (this.syncInProgress) {
      console.log('Sync already in progress');
      return { success: 0, failed: 0 };
    }

    const online = await this.isOnline();
    if (!online) {
      console.log('Device is offline, skipping sync');
      return { success: 0, failed: 0 };
    }

    this.syncInProgress = true;
    let successCount = 0;
    let failedCount = 0;

    try {
      const queue = await this.getPendingOrders();
      const allOrders = await this.getAllOrders();

      if (queue.length === 0) {
        console.log('No pending orders to sync');
        return { success: 0, failed: 0 };
      }

      console.log(`Syncing ${queue.length} pending orders...`);

      // Try batch sync first
      try {
        const response = await fetch(`${API_URL}/orders/batch`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ orders: queue }),
        });

        if (response.ok) {
          const result = await response.json();
          const syncedOrders = result.data;

          // Update all orders in local storage
          const updatedOrders = allOrders.map(order => {
            const synced = syncedOrders.find((s: Order) => s.id === order.id);
            return synced || order;
          });

          await this.saveOrders(updatedOrders);
          await this.savePendingOrders([]); // Clear queue

          successCount = syncedOrders.length;
          console.log(`✅ Batch synced ${successCount} orders`);
        } else {
          throw new Error('Batch sync failed');
        }
      } catch (batchError) {
        console.log('Batch sync failed, trying individual sync...');

        // Fallback to individual sync
        const remainingQueue: Order[] = [];

        for (const order of queue) {
          try {
            const syncedOrder = await this.syncOrderToServer(order);
            
            // Update in local storage
            const updatedOrders = allOrders.map(o => 
              o.id === syncedOrder.id ? syncedOrder : o
            );
            await this.saveOrders(updatedOrders);

            successCount++;
            console.log(`✅ Synced order: ${order.id}`);
          } catch (error) {
            console.error(`❌ Failed to sync order ${order.id}:`, error);
            remainingQueue.push({ ...order, status: 'failed' });
            failedCount++;
          }
        }

        // Update queue with failed orders
        await this.savePendingOrders(remainingQueue);
      }
    } catch (error) {
      console.error('Error during sync:', error);
    } finally {
      this.syncInProgress = false;
    }

    return { success: successCount, failed: failedCount };
  }

  // Delete an order
  async deleteOrder(orderId: string): Promise<void> {
    // Remove from local storage
    const allOrders = await this.getAllOrders();
    const updatedOrders = allOrders.filter(o => o.id !== orderId);
    await this.saveOrders(updatedOrders);

    // Remove from queue if present
    const queue = await this.getPendingOrders();
    const updatedQueue = queue.filter(o => o.id !== orderId);
    await this.savePendingOrders(updatedQueue);

    // Try to delete from server if online
    const online = await this.isOnline();
    if (online) {
      try {
        await fetch(`${API_URL}/orders/${orderId}`, {
          method: 'DELETE',
        });
      } catch (error) {
        console.error('Failed to delete order from server:', error);
      }
    }
  }

  // Clear all data (for testing)
  async clearAllData(): Promise<void> {
    await AsyncStorage.multiRemove([STORAGE_KEY, QUEUE_KEY]);
  }
}

export const orderService = new OrderService();
