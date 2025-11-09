import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Network from 'expo-network';
import { orderService, Order, OrderItem } from '../../services/orderService';
import OrderList from '../../components/OrderList';
import CreateOrderForm from '../../components/CreateOrderForm';
import { STRINGS } from '../../constants/strings';
import { orderScreenStyles as styles } from '../../styles/orderStyles';
import IconButton from '../../components/ui/IconButton';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>('');

  // Load orders on mount
  useEffect(() => {
    loadOrders();
    checkNetworkStatus();

    // Set up network listener
    const interval = setInterval(() => {
      checkNetworkStatus();
      autoSync();
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const checkNetworkStatus = async () => {
    const online = await orderService.isOnline();
    setIsOnline(online);
  };

  const loadOrders = async () => {
    const allOrders = await orderService.getAllOrders();
    setOrders(allOrders);
  };

  const autoSync = async () => {
    const online = await orderService.isOnline();
    if (online) {
      const result = await orderService.syncPendingOrders();
      if (result.success > 0) {
        setSyncStatus(STRINGS.ORDERS.SYNC_SUCCESS(result.success));
        loadOrders();
        setTimeout(() => setSyncStatus(''), 3000);
        
        // Show success alert
        Alert.alert(
          STRINGS.CREATE_ORDER.SYNC_SUCCESS_TITLE,
          STRINGS.CREATE_ORDER.SYNC_SUCCESS_MESSAGE(result.success)
        );
      }
      if (result.failed > 0) {
        // Show failure alert
        Alert.alert(
          STRINGS.CREATE_ORDER.SYNC_FAILED_TITLE,
          STRINGS.CREATE_ORDER.SYNC_FAILED_MESSAGE(result.failed)
        );
      }
    }
  };

  const handleCreateOrder = async (items: OrderItem[], amount: number) => {
    try {
      await orderService.createOrder(items, amount);
      await loadOrders();
      setShowCreateForm(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to create order');
      console.error('Error creating order:', error);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await orderService.deleteOrder(orderId);
      await loadOrders();
    } catch (error) {
      Alert.alert('Error', 'Failed to delete order');
      console.error('Error deleting order:', error);
    }
  };

  const handleManualSync = async () => {
    if (!isOnline) {
      Alert.alert(STRINGS.ORDERS.TITLE, STRINGS.ORDERS.CANNOT_SYNC_OFFLINE);
      return;
    }

    setRefreshing(true);
    try {
      const result = await orderService.syncPendingOrders();
      await loadOrders();
      
      if (result.success > 0 && result.failed > 0) {
        // Partial sync
        Alert.alert(
          STRINGS.CREATE_ORDER.SYNC_PARTIAL_TITLE,
          STRINGS.CREATE_ORDER.SYNC_PARTIAL_MESSAGE(result.success, result.failed)
        );
      } else if (result.success > 0) {
        // All synced successfully
        Alert.alert(
          STRINGS.CREATE_ORDER.SYNC_SUCCESS_TITLE,
          STRINGS.CREATE_ORDER.SYNC_SUCCESS_MESSAGE(result.success)
        );
      } else if (result.failed > 0) {
        // All failed
        Alert.alert(
          STRINGS.CREATE_ORDER.SYNC_FAILED_TITLE,
          STRINGS.CREATE_ORDER.SYNC_FAILED_MESSAGE(result.failed)
        );
      } else {
        Alert.alert(STRINGS.ORDERS.SYNC_COMPLETE, STRINGS.ORDERS.NO_PENDING);
      }
    } catch (error) {
      Alert.alert(STRINGS.COMMON.ERROR, 'Failed to sync orders');
      console.error('Error syncing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await checkNetworkStatus();
    await loadOrders();
    if (isOnline) {
      await orderService.syncPendingOrders();
      await loadOrders();
    }
    setRefreshing(false);
  }, [isOnline]);

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  if (showCreateForm) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setShowCreateForm(false)}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
            <Text style={styles.backButtonText}>{STRINGS.ORDERS.BACK}</Text>
          </TouchableOpacity>
        </View>
        <CreateOrderForm onCreateOrder={handleCreateOrder} isOnline={isOnline} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{STRINGS.ORDERS.TITLE}</Text>
          <View style={styles.headerSubtitle}>
            <View style={[styles.statusDot, { backgroundColor: isOnline ? '#34C759' : '#FF9500' }]} />
            <Text style={styles.statusText}>
              {isOnline ? STRINGS.ORDERS.ONLINE : STRINGS.ORDERS.OFFLINE}
            </Text>
            {pendingCount > 0 && (
              <Text style={styles.pendingText}>• {STRINGS.ORDERS.PENDING_COUNT(pendingCount)}</Text>
            )}
          </View>
        </View>
        <View style={styles.headerActions}>
          {pendingCount > 0 && isOnline && (
            <IconButton
              icon="sync"
              onPress={handleManualSync}
              size={20}
            />
          )}
          <IconButton
            icon="add"
            onPress={() => setShowCreateForm(true)}
            backgroundColor="#007AFF"
            color="#FFFFFF"
          />
        </View>
      </View>

      {syncStatus !== '' && (
        <View style={styles.syncStatusBanner}>
          <Text style={styles.syncStatusText}>{syncStatus}</Text>
        </View>
      )}

      <OrderList 
        orders={orders} 
        onDeleteOrder={handleDeleteOrder}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}
