// Static text constants for the app

export const STRINGS = {
  // Orders Screen
  ORDERS: {
    TITLE: 'Orders',
    ONLINE: 'Online',
    OFFLINE: 'Offline',
    PENDING_COUNT: (count: number) => `${count} pending`,
    SYNC_SUCCESS: (count: number) => `✅ Synced ${count} order(s)`,
    SYNC_COMPLETE: 'Sync Complete',
    SYNC_RESULT: (success: number, failed: number) => 
      `Synced: ${success}\nFailed: ${failed}`,
    NO_PENDING: 'No pending orders to sync',
    CANNOT_SYNC_OFFLINE: 'Cannot sync while offline',
    BACK: 'Back',
  },

  // Create Order Form
  CREATE_ORDER: {
    TITLE: 'Create New Order',
    ITEMS_SECTION: 'Items',
    ADD_ITEM: 'Add Item',
    ITEM_NAME_PLACEHOLDER: 'Item name',
    QUANTITY_PLACEHOLDER: 'Qty',
    AMOUNT_SECTION: 'Total Amount',
    AMOUNT_PLACEHOLDER: '0.00',
    CREATE_BUTTON: 'Create Order',
    OFFLINE_NOTICE: "You're offline. Order will be saved locally and synced when connection is restored.",
    
    // Validation
    ERROR_NO_ITEMS: 'Please add at least one item',
    ERROR_NO_AMOUNT: 'Please enter an amount',
    ERROR_INVALID_AMOUNT: 'Please enter a valid amount greater than 0',
    
    // Success
    SUCCESS_TITLE: 'Success',
    SUCCESS_ONLINE: 'Order created and synced!',
    SUCCESS_OFFLINE: 'Order created! Will sync when online.',
    
    // Sync Alerts
    SYNC_SUCCESS_TITLE: 'Sync Successful',
    SYNC_SUCCESS_MESSAGE: (count: number) => `Successfully synced ${count} order(s) to server`,
    SYNC_FAILED_TITLE: 'Sync Failed',
    SYNC_FAILED_MESSAGE: (count: number) => `Failed to sync ${count} order(s). Will retry automatically.`,
    SYNC_PARTIAL_TITLE: 'Partial Sync',
    SYNC_PARTIAL_MESSAGE: (success: number, failed: number) => 
      `Synced: ${success}\nFailed: ${failed}\n\nFailed orders will retry automatically.`,
  },

  // Order List
  ORDER_LIST: {
    EMPTY_TITLE: 'No orders yet',
    EMPTY_SUBTITLE: 'Create your first order to get started',
    DELETE_TITLE: 'Delete Order',
    DELETE_MESSAGE: 'Are you sure you want to delete this order?',
    DELETE_CANCEL: 'Cancel',
    DELETE_CONFIRM: 'Delete',
    ITEMS_LABEL: 'Items:',
    TOTAL_LABEL: 'Total:',
    SYNCED_AT: 'Synced:',
    
    // Status
    STATUS_PENDING: 'Pending',
    STATUS_SYNCED: 'Synced',
    STATUS_FAILED: 'Failed',
  },

  // Common
  COMMON: {
    ERROR: 'Error',
    OK: 'OK',
    CANCEL: 'Cancel',
  },
};
