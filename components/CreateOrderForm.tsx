import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { OrderItem } from '../services/orderService';
import { STRINGS } from '../constants/strings';
import { createOrderStyles as styles } from '../styles/createOrderStyles';
import Button from './ui/Button';
import Input from './ui/Input';

interface CreateOrderFormProps {
  onCreateOrder: (items: OrderItem[], amount: number) => void;
  isOnline: boolean;
}

export default function CreateOrderForm({ onCreateOrder, isOnline }: CreateOrderFormProps) {
  const [items, setItems] = useState<OrderItem[]>([{ name: '', quantity: 1 }]);
  const [amount, setAmount] = useState('');
  const [quantities, setQuantities] = useState<string[]>(['1']);

  const addItem = () => {
    setItems([...items, { name: '', quantity: 1 }]);
    setQuantities([...quantities, '1']);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
      setQuantities(quantities.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const updateQuantity = (index: number, value: string) => {
    const newQuantities = [...quantities];
    newQuantities[index] = value;
    setQuantities(newQuantities);
    
    // Update the item with parsed quantity
    const newItems = [...items];
    const qty = parseInt(value) || 0;
    newItems[index] = { ...newItems[index], quantity: qty };
    setItems(newItems);
  };

  const handleSubmit = () => {
    // Validation
    const validItems = items.filter(item => item.name.trim() !== '');
    
    if (validItems.length === 0) {
      Alert.alert(STRINGS.COMMON.ERROR, STRINGS.CREATE_ORDER.ERROR_NO_ITEMS);
      return;
    }

    // Check if amount is empty or invalid
    if (!amount || amount.trim() === '') {
      Alert.alert(STRINGS.COMMON.ERROR, STRINGS.CREATE_ORDER.ERROR_NO_AMOUNT);
      return;
    }

    const amountNum = parseFloat(amount);
    
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert(STRINGS.COMMON.ERROR, STRINGS.CREATE_ORDER.ERROR_INVALID_AMOUNT);
      return;
    }

    // Validate quantities
    const itemsWithQuantity = validItems.map((item, idx) => ({
      ...item,
      quantity: parseInt(quantities[idx]) || 1
    }));

    // Create order
    onCreateOrder(itemsWithQuantity, amountNum);

    // Reset form
    setItems([{ name: '', quantity: 1 }]);
    setQuantities(['1']);
    setAmount('');

    Alert.alert(
      STRINGS.CREATE_ORDER.SUCCESS_TITLE,
      isOnline 
        ? STRINGS.CREATE_ORDER.SUCCESS_ONLINE
        : STRINGS.CREATE_ORDER.SUCCESS_OFFLINE
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{STRINGS.CREATE_ORDER.TITLE}</Text>
        <View style={[styles.statusIndicator, { backgroundColor: isOnline ? '#34C759' : '#FF9500' }]}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{isOnline ? STRINGS.ORDERS.ONLINE : STRINGS.ORDERS.OFFLINE}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{STRINGS.CREATE_ORDER.ITEMS_SECTION}</Text>
          <TouchableOpacity onPress={addItem} style={styles.addButton}>
            <Ionicons name="add-circle" size={24} color="#007AFF" />
            <Text style={styles.addButtonText}>{STRINGS.CREATE_ORDER.ADD_ITEM}</Text>
          </TouchableOpacity>
        </View>

        {items.map((item, index) => (
          <View key={index} style={styles.itemContainer}>
            <View style={styles.itemInputs}>
              <Input
                style={styles.itemNameInput}
                placeholder={STRINGS.CREATE_ORDER.ITEM_NAME_PLACEHOLDER}
                value={item.name}
                onChangeText={(text: string) => updateItem(index, 'name', text)}
              />
              <Input
                style={styles.quantityInput}
                placeholder={STRINGS.CREATE_ORDER.QUANTITY_PLACEHOLDER}
                keyboardType="numeric"
                value={quantities[index]}
                onChangeText={(text: string) => updateQuantity(index, text)}
              />
            </View>
            {items.length > 1 && (
              <TouchableOpacity
                onPress={() => removeItem(index)}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle" size={24} color="#FF3B30" />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{STRINGS.CREATE_ORDER.AMOUNT_SECTION}</Text>
        <View style={styles.amountInputContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <Input
            style={styles.amountInput}
            placeholder={STRINGS.CREATE_ORDER.AMOUNT_PLACEHOLDER}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>
      </View>

      <Button
        title={STRINGS.CREATE_ORDER.CREATE_BUTTON}
        onPress={handleSubmit}
        icon="checkmark-circle"
        style={styles.submitButton}
      />

      {!isOnline && (
        <View style={styles.offlineNotice}>
          <Ionicons name="information-circle" size={20} color="#FF9500" />
          <Text style={styles.offlineNoticeText}>
            {STRINGS.CREATE_ORDER.OFFLINE_NOTICE}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
