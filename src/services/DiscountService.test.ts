import { DiscountService } from './DiscountService';
import { Store } from '../store/Store';
import { Order } from '../types';

describe('DiscountService', () => {
  let store: Store;
  let discountService: DiscountService;

  beforeEach(() => {
    store = new Store(5); // Every 5th order
    discountService = new DiscountService(store);
  });

  describe('generateDiscountCode', () => {
    it('should return null if no orders exist', () => {
      const code = discountService.generateDiscountCode();
      expect(code).toBeNull();
    });

    it('should return null if last order does not qualify', () => {
      const order: Order = {
        id: 'order1',
        userId: 'user1',
        items: [{ itemId: '1', name: 'Item', price: 100, quantity: 1 }],
        subtotal: 100,
        discountAmount: 0,
        total: 100,
        orderNumber: 4, // Not a multiple of 5
        createdAt: new Date(),
      };
      store.createOrder(order);

      const code = discountService.generateDiscountCode();
      expect(code).toBeNull();
    });

    it('should generate code for qualifying order', () => {
      const order: Order = {
        id: 'order1',
        userId: 'user1',
        items: [{ itemId: '1', name: 'Item', price: 100, quantity: 1 }],
        subtotal: 100,
        discountAmount: 0,
        total: 100,
        orderNumber: 5, // Multiple of 5
        createdAt: new Date(),
      };
      store.createOrder(order);

      const code = discountService.generateDiscountCode();
      expect(code).not.toBeNull();
      expect(code?.code).toBeDefined();
      expect(code?.discountPercent).toBe(10);
      expect(code?.isUsed).toBe(false);
      expect(code?.orderNumber).toBe(5);
    });

    it('should return existing code if already generated for order', () => {
      const order: Order = {
        id: 'order1',
        userId: 'user1',
        items: [{ itemId: '1', name: 'Item', price: 100, quantity: 1 }],
        subtotal: 100,
        discountAmount: 0,
        total: 100,
        orderNumber: 5,
        createdAt: new Date(),
      };
      store.createOrder(order);

      const code1 = discountService.generateDiscountCode();
      const code2 = discountService.generateDiscountCode();

      expect(code1).toBe(code2); // Should return same code
    });
  });

  describe('getAllDiscountCodes', () => {
    it('should return all discount codes', () => {
      const order: Order = {
        id: 'order1',
        userId: 'user1',
        items: [{ itemId: '1', name: 'Item', price: 100, quantity: 1 }],
        subtotal: 100,
        discountAmount: 0,
        total: 100,
        orderNumber: 5,
        createdAt: new Date(),
      };
      store.createOrder(order);
      discountService.generateDiscountCode();

      const codes = discountService.getAllDiscountCodes();
      expect(codes.length).toBe(1);
    });
  });
});
