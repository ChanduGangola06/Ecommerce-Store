import { Store } from '../store/Store';
import { Cart, CartItem, Item, AddToCartRequest } from '../types';

/**
 * Service for managing shopping cart operations
 */
export class CartService {
  constructor(private store: Store) {}

  /**
   * Add an item to the user's cart
   * If the item already exists, update the quantity
   */
  addToCart(userId: string, request: AddToCartRequest): Cart {
    const { itemId, quantity } = request;

    // Validate item exists
    const item = this.store.getItem(itemId);
    if (!item) {
      throw new Error(`Item with ID ${itemId} not found`);
    }

    // Validate quantity
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    // Get or create cart
    const cart = this.store.getOrCreateCart(userId);

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(ci => ci.itemId === itemId);

    if (existingItemIndex >= 0) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({ itemId, quantity });
    }

    // Update cart in store
    return this.store.updateCart(userId, cart.items);
  }

  /**
   * Get user's cart with full item details
   */
  getCart(userId: string): {
    cart: Cart;
    items: Array<{
      item: Item;
      quantity: number;
      subtotal: number;
    }>;
    total: number;
  } {
    const cart = this.store.getCart(userId);
    if (!cart || cart.items.length === 0) {
      return {
        cart: this.store.getOrCreateCart(userId),
        items: [],
        total: 0,
      };
    }

    const itemsWithDetails = cart.items.map(cartItem => {
      const item = this.store.getItem(cartItem.itemId);
      if (!item) {
        throw new Error(`Item with ID ${cartItem.itemId} not found`);
      }
      return {
        item,
        quantity: cartItem.quantity,
        subtotal: item.price * cartItem.quantity,
      };
    });

    const total = itemsWithDetails.reduce((sum, item) => sum + item.subtotal, 0);

    return {
      cart,
      items: itemsWithDetails,
      total,
    };
  }

  /**
   * Remove an item from cart
   */
  removeFromCart(userId: string, itemId: string): Cart {
    const cart = this.store.getCart(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const updatedItems = cart.items.filter(ci => ci.itemId !== itemId);
    return this.store.updateCart(userId, updatedItems);
  }

  /**
   * Update item quantity in cart
   */
  updateCartItem(userId: string, itemId: string, quantity: number): Cart {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    const cart = this.store.getCart(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex(ci => ci.itemId === itemId);
    if (itemIndex < 0) {
      throw new Error(`Item ${itemId} not found in cart`);
    }

    const updatedItems = [...cart.items];
    updatedItems[itemIndex] = { ...updatedItems[itemIndex], quantity };

    return this.store.updateCart(userId, updatedItems);
  }
}
