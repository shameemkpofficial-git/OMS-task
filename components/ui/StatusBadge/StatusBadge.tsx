import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Order } from '../../../services/orderService';
import { styles } from './styles';

interface StatusBadgeProps {
  status: Order['status'];
  label: string;
}

const STATUS_CONFIG = {
  pending: {
    icon: 'time-outline' as const,
    color: '#FF9500',
    bg: '#FFF3E0',
  },
  synced: {
    icon: 'checkmark-circle' as const,
    color: '#34C759',
    bg: '#E8F5E9',
  },
  failed: {
    icon: 'alert-circle' as const,
    color: '#FF3B30',
    bg: '#FFEBEE',
  },
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const { icon, color, bg } = STATUS_CONFIG[status];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}
