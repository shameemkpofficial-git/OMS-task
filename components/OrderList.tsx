import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Order } from '../services/orderService';
import { STRINGS } from '../constants/strings';
import { orderListStyles as styles } from '../styles/orderListStyles';
import StatusBadge from './ui/StatusBadge';

interface OrderListProps {
  orders: Order[];
  onDeleteOrder: (orderId: string) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export default function OrderList({ orders, onDeleteOrder, refreshing, onRefresh }: OrderListProps) {
  const handleDelete = (orderId: string) => {
    Alert.alert(
      STRINGS.ORDER_LIST.DELETE_TITLE,
      STRINGS.ORDER_LIST.DELETE_MESSAGE,
      [
        { text: STRINGS.ORDER_LIST.DELETE_CANCEL, style: 'cancel' },
        {
          text: STRINGS.ORDER_LIST.DELETE_CONFIRM,
          style: 'destructive',
          onPress: () => onDeleteOrder(orderId),
        },
      ]
    );
  };

  const getStatusLabel = (status: Order['status']): string => {
    switch (status) {
      case 'pending':
        return STRINGS.ORDER_LIST.STATUS_PENDING;
      case 'synced':
        return STRINGS.ORDER_LIST.STATUS_SYNCED;
      case 'failed':
        return STRINGS.ORDER_LIST.STATUS_FAILED;
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>{item.id}</Text>
          <Text style={styles.orderDate}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>
        <StatusBadge status={item.status} label={getStatusLabel(item.status)} />
        <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
      </TouchableOpacity>
      </View>

      <View style={styles.orderBody}>
        <View style={styles.itemsContainer}>
          <Text style={styles.itemsLabel}>{STRINGS.ORDER_LIST.ITEMS_LABEL}</Text>
          {item.items.map((orderItem, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemText}>• {orderItem.name}</Text>
              {orderItem.quantity && (
                <Text style={styles.itemQuantity}>x{orderItem.quantity}</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amountLabel}>{STRINGS.ORDER_LIST.TOTAL_LABEL}</Text>
          <Text style={styles.amountValue}>${item.amount.toFixed(2)}</Text>
        </View>
      </View>

      {item.syncedAt && (
        <Text style={styles.syncedText}>
          {STRINGS.ORDER_LIST.SYNCED_AT} {new Date(item.syncedAt).toLocaleString()}
        </Text>
      )}

      
    </View>
  );

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="receipt-outline" size={64} color="#C7C7CC" />
        <Text style={styles.emptyText}>{STRINGS.ORDER_LIST.EMPTY_TITLE}</Text>
        <Text style={styles.emptySubtext}>{STRINGS.ORDER_LIST.EMPTY_SUBTITLE}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      renderItem={renderOrder}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing || false} onRefresh={onRefresh} />
        ) : undefined
      }
    />
  );
}
