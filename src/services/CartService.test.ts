import { CartService } from './CartService';
import { Store } from '../store/Store';

describe('CartService', () => {
  let store: Store;
  let cartService: CartService;
  const userId = 'user1';

  beforeEach(() => {
    store = new Store();
    cartService = new CartService(store);
  });

  describe('addToCart', () => {
    it('should add an item to cart', () => {
      const items = store.getItems();
      const item = items[0];

      const cart = cartService.addToCart(userId, {
        itemId: item.id,
        quantity: 2,
      });

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].itemId).toBe(item.id);
      expect(cart.items[0].quantity).toBe(2);
    });

    it('should update quantity if item already exists in cart', () => {
      const items = store.getItems();
      const item = items[0];

      cartService.addToCart(userId, { itemId: item.id, quantity: 2 });
      const cart = cartService.addToCart(userId, { itemId: item.id, quantity: 3 });

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('should throw error for non-existent item', () => {
      expect(() => {
        cartService.addToCart(userId, { itemId: 'non-existent', quantity: 1 });
      }).toThrow('Item with ID non-existent not found');
    });

    it('should throw error for invalid quantity', () => {
      const items = store.getItems();
      const item = items[0];

      expect(() => {
        cartService.addToCart(userId, { itemId: item.id, quantity: 0 });
      }).toThrow('Quantity must be greater than 0');
    });
  });

  describe('getCart', () => {
    it('should return empty cart for new user', () => {
      const result = cartService.getCart(userId);
      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should return cart with item details', () => {
      const items = store.getItems();
      const item = items[0];

      cartService.addToCart(userId, { itemId: item.id, quantity: 2 });
      const result = cartService.getCart(userId);

      expect(result.items.length).toBe(1);
      expect(result.items[0].item.id).toBe(item.id);
      expect(result.items[0].quantity).toBe(2);
      expect(result.items[0].subtotal).toBe(item.price * 2);
      expect(result.total).toBe(item.price * 2);
    });
  });

  describe('removeFromCart', () => {
    it('should remove an item from cart', () => {
      const items = store.getItems();
      cartService.addToCart(userId, { itemId: items[0].id, quantity: 1 });
      cartService.addToCart(userId, { itemId: items[1].id, quantity: 1 });

      const cart = cartService.removeFromCart(userId, items[0].id);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].itemId).toBe(items[1].id);
    });

    it('should throw error if cart not found', () => {
      expect(() => {
        cartService.removeFromCart('non-existent-user', 'item1');
      }).toThrow('Cart not found');
    });
  });

  describe('updateCartItem', () => {
    it('should update item quantity', () => {
      const items = store.getItems();
      cartService.addToCart(userId, { itemId: items[0].id, quantity: 2 });

      const cart = cartService.updateCartItem(userId, items[0].id, 5);

      expect(cart.items[0].quantity).toBe(5);
    });

    it('should throw error for invalid quantity', () => {
      const items = store.getItems();
      cartService.addToCart(userId, { itemId: items[0].id, quantity: 2 });

      expect(() => {
        cartService.updateCartItem(userId, items[0].id, 0);
      }).toThrow('Quantity must be greater than 0');
    });
  });
});
