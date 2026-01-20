import { CheckoutService } from './CheckoutService';
import { Store } from '../store/Store';
import { DiscountCode } from '../types';

describe('CheckoutService', () => {
  let store: Store;
  let checkoutService: CheckoutService;
  const userId = 'user1';

  beforeEach(() => {
    store = new Store(5);
    checkoutService = new CheckoutService(store);
  });

  describe('checkout', () => {
    it('should process checkout without discount code', () => {
      const items = store.getItems();
      const cartService = store.getOrCreateCart(userId);
      store.updateCart(userId, [
        { itemId: items[0].id, quantity: 1 },
        { itemId: items[1].id, quantity: 2 },
      ]);

      const result = checkoutService.checkout(userId, {});

      expect(result.orderId).toBeDefined();
      expect(result.subtotal).toBeGreaterThan(0);
      expect(result.discountAmount).toBe(0);
      expect(result.total).toBe(result.subtotal);
      expect(store.getCart(userId)).toBeUndefined(); // Cart should be cleared
    });

    it('should apply valid discount code', () => {
      const items = store.getItems();
      store.updateCart(userId, [{ itemId: items[0].id, quantity: 1 }]);

      const discountCode: DiscountCode = {
        code: 'TEST10',
        discountPercent: 10,
        isUsed: false,
        createdAt: new Date(),
        orderNumber: 5,
      };
      store.addDiscountCode(discountCode);

      const result = checkoutService.checkout(userId, { discountCode: 'TEST10' });

      expect(result.discountCode).toBe('TEST10');
      expect(result.discountAmount).toBeGreaterThan(0);
      expect(result.total).toBeLessThan(result.subtotal);
      expect(store.getDiscountCode('TEST10')?.isUsed).toBe(true);
    });

    it('should throw error for invalid discount code', () => {
      const items = store.getItems();
      store.updateCart(userId, [{ itemId: items[0].id, quantity: 1 }]);

      expect(() => {
        checkoutService.checkout(userId, { discountCode: 'INVALID' });
      }).toThrow('Invalid discount code');
    });

    it('should throw error for already used discount code', () => {
      const items = store.getItems();
      store.updateCart(userId, [{ itemId: items[0].id, quantity: 1 }]);

      const discountCode: DiscountCode = {
        code: 'USED10',
        discountPercent: 10,
        isUsed: true,
        createdAt: new Date(),
        orderNumber: 5,
      };
      store.addDiscountCode(discountCode);

      expect(() => {
        checkoutService.checkout(userId, { discountCode: 'USED10' });
      }).toThrow('Discount code has already been used');
    });

    it('should throw error for empty cart', () => {
      expect(() => {
        checkoutService.checkout(userId, {});
      }).toThrow('Cart is empty');
    });
  });
});
