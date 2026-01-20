import { Store } from './Store';
import { Item, Order, DiscountCode } from '../types';

describe('Store', () => {
  let store: Store;

  beforeEach(() => {
    store = new Store(5); // Every 5th order gets discount
  });

  describe('Item management', () => {
    it('should initialize with default items', () => {
      const items = store.getItems();
      expect(items.length).toBeGreaterThan(0);
    });

    it('should get an item by ID', () => {
      const items = store.getItems();
      const item = store.getItem(items[0].id);
      expect(item).toBeDefined();
      expect(item?.id).toBe(items[0].id);
    });

    it('should return undefined for non-existent item', () => {
      const item = store.getItem('non-existent');
      expect(item).toBeUndefined();
    });
  });

  describe('Cart management', () => {
    const userId = 'user1';

    it('should create a new cart for a user', () => {
      const cart = store.getOrCreateCart(userId);
      expect(cart).toBeDefined();
      expect(cart.userId).toBe(userId);
      expect(cart.items).toEqual([]);
    });

    it('should return existing cart if it exists', () => {
      const cart1 = store.getOrCreateCart(userId);
      const cart2 = store.getOrCreateCart(userId);
      expect(cart1).toBe(cart2);
    });

    it('should update cart items', () => {
      store.getOrCreateCart(userId);
      const updatedCart = store.updateCart(userId, [
        { itemId: '1', quantity: 2 },
        { itemId: '2', quantity: 1 },
      ]);
      expect(updatedCart.items.length).toBe(2);
    });

    it('should clear cart', () => {
      store.getOrCreateCart(userId);
      store.clearCart(userId);
      const cart = store.getCart(userId);
      expect(cart).toBeUndefined();
    });
  });

  describe('Order management', () => {
    it('should generate sequential order numbers', () => {
      const orderNum1 = store.getNextOrderNumber();
      const orderNum2 = store.getNextOrderNumber();
      expect(orderNum2).toBe(orderNum1 + 1);
    });

    it('should create and retrieve orders', () => {
      const order: Order = {
        id: 'order1',
        userId: 'user1',
        items: [{ itemId: '1', name: 'Laptop', price: 999.99, quantity: 1 }],
        subtotal: 999.99,
        discountAmount: 0,
        total: 999.99,
        orderNumber: 1,
        createdAt: new Date(),
      };
      store.createOrder(order);
      const orders = store.getAllOrders();
      expect(orders.length).toBe(1);
      expect(orders[0].id).toBe('order1');
    });
  });

  describe('Discount code management', () => {
    it('should check if order qualifies for discount', () => {
      expect(store.shouldGenerateDiscountCode(5)).toBe(true);
      expect(store.shouldGenerateDiscountCode(10)).toBe(true);
      expect(store.shouldGenerateDiscountCode(4)).toBe(false);
      expect(store.shouldGenerateDiscountCode(6)).toBe(false);
    });

    it('should add and retrieve discount codes', () => {
      const discountCode: DiscountCode = {
        code: 'TEST123',
        discountPercent: 10,
        isUsed: false,
        createdAt: new Date(),
        orderNumber: 5,
      };
      store.addDiscountCode(discountCode);
      const retrieved = store.getDiscountCode('TEST123');
      expect(retrieved).toBeDefined();
      expect(retrieved?.code).toBe('TEST123');
    });

    it('should mark discount code as used', () => {
      const discountCode: DiscountCode = {
        code: 'TEST123',
        discountPercent: 10,
        isUsed: false,
        createdAt: new Date(),
        orderNumber: 5,
      };
      store.addDiscountCode(discountCode);
      store.markDiscountCodeAsUsed('TEST123');
      const retrieved = store.getDiscountCode('TEST123');
      expect(retrieved?.isUsed).toBe(true);
      expect(retrieved?.usedAt).toBeDefined();
    });

    it('should get next available discount code', () => {
      const code1: DiscountCode = {
        code: 'CODE1',
        discountPercent: 10,
        isUsed: true,
        createdAt: new Date(),
        orderNumber: 5,
      };
      const code2: DiscountCode = {
        code: 'CODE2',
        discountPercent: 10,
        isUsed: false,
        createdAt: new Date(Date.now() + 1000),
        orderNumber: 10,
      };
      const code3: DiscountCode = {
        code: 'CODE3',
        discountPercent: 10,
        isUsed: false,
        createdAt: new Date(),
        orderNumber: 15,
      };
      store.addDiscountCode(code1);
      store.addDiscountCode(code2);
      store.addDiscountCode(code3);

      const available = store.getNextAvailableDiscountCode();
      expect(available).toBeDefined();
      expect(available?.code).toBe('CODE3'); // Should be the oldest unused code
    });
  });

  describe('Statistics', () => {
    it('should calculate statistics correctly', () => {
      const order1: Order = {
        id: 'order1',
        userId: 'user1',
        items: [
          { itemId: '1', name: 'Laptop', price: 999.99, quantity: 1 },
          { itemId: '2', name: 'Mouse', price: 29.99, quantity: 2 },
        ],
        subtotal: 1059.97,
        discountAmount: 0,
        total: 1059.97,
        orderNumber: 1,
        createdAt: new Date(),
      };

      const order2: Order = {
        id: 'order2',
        userId: 'user2',
        items: [{ itemId: '3', name: 'Keyboard', price: 79.99, quantity: 1 }],
        subtotal: 79.99,
        discountAmount: 7.99,
        total: 72.00,
        orderNumber: 2,
        createdAt: new Date(),
      };

      store.createOrder(order1);
      store.createOrder(order2);

      const stats = store.getStatistics();
      expect(stats.totalItemsPurchased).toBe(4); // 1 + 2 + 1
      expect(stats.totalPurchaseAmount).toBe(1131.97); // 1059.97 + 72.00
      expect(stats.totalDiscountAmount).toBe(7.99);
    });
  });
});
