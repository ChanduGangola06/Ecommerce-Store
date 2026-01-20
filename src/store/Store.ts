import { Cart, Order, DiscountCode, Item, CartItem } from '../types';

/**
 * In-memory store for the e-commerce application
 * This class manages all data persistence in memory
 */
export class Store {
  // Product catalog
  private items: Map<string, Item> = new Map();

  // User carts: userId -> Cart
  private carts: Map<string, Cart> = new Map();

  // Orders: orderId -> Order
  private orders: Map<string, Order> = new Map();

  // Discount codes: code -> DiscountCode
  private discountCodes: Map<string, DiscountCode> = new Map();

  // Sequential order number counter
  private orderCounter: number = 0;

  // Configuration: every nth order gets a discount code
  private readonly nthOrderForDiscount: number;

  constructor(nthOrderForDiscount: number = 5) {
    this.nthOrderForDiscount = nthOrderForDiscount;
    this.initializeDefaultItems();
  }

  /**
   * Initialize the store with some default items
   */
  private initializeDefaultItems(): void {
    const defaultItems: Item[] = [
      { id: '1', name: 'Laptop', price: 999.99, description: 'High-performance laptop' },
      { id: '2', name: 'Mouse', price: 29.99, description: 'Wireless mouse' },
      { id: '3', name: 'Keyboard', price: 79.99, description: 'Mechanical keyboard' },
      { id: '4', name: 'Monitor', price: 299.99, description: '27-inch 4K monitor' },
      { id: '5', name: 'Headphones', price: 149.99, description: 'Noise-cancelling headphones' },
    ];

    defaultItems.forEach(item => this.items.set(item.id, item));
  }

  /**
   * Get all available items
   */
  getItems(): Item[] {
    return Array.from(this.items.values());
  }

  /**
   * Get an item by ID
   */
  getItem(itemId: string): Item | undefined {
    return this.items.get(itemId);
  }

  /**
   * Get or create a cart for a user
   */
  getOrCreateCart(userId: string): Cart {
    if (!this.carts.has(userId)) {
      const now = new Date();
      this.carts.set(userId, {
        userId,
        items: [],
        createdAt: now,
        updatedAt: now,
      });
    }
    return this.carts.get(userId)!;
  }

  /**
   * Get a user's cart
   */
  getCart(userId: string): Cart | undefined {
    return this.carts.get(userId);
  }

  /**
   * Update a user's cart
   */
  updateCart(userId: string, items: CartItem[]): Cart {
    const cart = this.getOrCreateCart(userId);
    cart.items = items;
    cart.updatedAt = new Date();
    return cart;
  }

  /**
   * Clear a user's cart
   */
  clearCart(userId: string): void {
    this.carts.delete(userId);
  }

  /**
   * Create a new order
   */
  createOrder(order: Order): void {
    this.orders.set(order.id, order);
    this.orderCounter = Math.max(this.orderCounter, order.orderNumber);
  }

  /**
   * Get the next order number
   */
  getNextOrderNumber(): number {
    this.orderCounter++;
    return this.orderCounter;
  }

  /**
   * Check if the current order number qualifies for a discount code
   */
  shouldGenerateDiscountCode(orderNumber: number): boolean {
    return orderNumber % this.nthOrderForDiscount === 0;
  }

  /**
   * Get the nth order configuration
   */
  getNthOrderForDiscount(): number {
    return this.nthOrderForDiscount;
  }

  /**
   * Get all orders
   */
  getAllOrders(): Order[] {
    return Array.from(this.orders.values());
  }

  /**
   * Add a discount code
   */
  addDiscountCode(discountCode: DiscountCode): void {
    this.discountCodes.set(discountCode.code, discountCode);
  }

  /**
   * Get a discount code
   */
  getDiscountCode(code: string): DiscountCode | undefined {
    return this.discountCodes.get(code);
  }

  /**
   * Get all discount codes
   */
  getAllDiscountCodes(): DiscountCode[] {
    return Array.from(this.discountCodes.values());
  }

  /**
   * Mark a discount code as used
   */
  markDiscountCodeAsUsed(code: string): void {
    const discountCode = this.discountCodes.get(code);
    if (discountCode) {
      discountCode.isUsed = true;
      discountCode.usedAt = new Date();
    }
  }

  /**
   * Get the next available (unused) discount code
   */
  getNextAvailableDiscountCode(): DiscountCode | undefined {
    return Array.from(this.discountCodes.values())
      .filter(dc => !dc.isUsed)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
  }

  /**
   * Check if there's an available discount code
   */
  hasAvailableDiscountCode(): boolean {
    return this.getNextAvailableDiscountCode() !== undefined;
  }

  /**
   * Get statistics for admin
   */
  getStatistics() {
    const allOrders = this.getAllOrders();
    const totalItemsPurchased = allOrders.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );
    const totalPurchaseAmount = allOrders.reduce((sum, order) => sum + order.total, 0);
    const totalDiscountAmount = allOrders.reduce((sum, order) => sum + order.discountAmount, 0);
    const discountCodes = this.getAllDiscountCodes();

    return {
      totalItemsPurchased,
      totalPurchaseAmount,
      discountCodes,
      totalDiscountAmount,
    };
  }
}
