import { Store } from '../store/Store';
import { Order, CheckoutRequest, CheckoutResponse, CartItem } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for handling checkout operations
 */
export class CheckoutService {
  constructor(private store: Store) {}

  /**
   * Process checkout for a user's cart
   * Validates discount code if provided and creates an order
   */
  checkout(userId: string, request: CheckoutRequest): CheckoutResponse {
    const cart = this.store.getCart(userId);
    if (!cart || cart.items.length === 0) {
      throw new Error('Cart is empty');
    }

    // Calculate subtotal
    let subtotal = 0;
    const orderItems = cart.items.map(cartItem => {
      const item = this.store.getItem(cartItem.itemId);
      if (!item) {
        throw new Error(`Item with ID ${cartItem.itemId} not found`);
      }
      const itemTotal = item.price * cartItem.quantity;
      subtotal += itemTotal;
      return {
        itemId: item.id,
        name: item.name,
        price: item.price,
        quantity: cartItem.quantity,
      };
    });

    // Validate and apply discount code if provided
    let discountAmount = 0;
    let discountCode: string | undefined;
    let message: string | undefined;

    if (request.discountCode) {
      const discount = this.store.getDiscountCode(request.discountCode);
      if (!discount) {
        throw new Error('Invalid discount code');
      }
      if (discount.isUsed) {
        throw new Error('Discount code has already been used');
      }
      discountCode = discount.code;
      discountAmount = (subtotal * discount.discountPercent) / 100;
      this.store.markDiscountCodeAsUsed(discountCode);
      message = `Discount of ${discount.discountPercent}% applied successfully`;
    }

    const total = subtotal - discountAmount;

    // Create order
    const orderNumber = this.store.getNextOrderNumber();
    const order: Order = {
      id: uuidv4(),
      userId,
      items: orderItems,
      subtotal,
      discountAmount,
      total,
      discountCode,
      orderNumber,
      createdAt: new Date(),
    };

    this.store.createOrder(order);

    // Clear cart after successful checkout
    this.store.clearCart(userId);

    // Check if this order qualifies for a discount code
    if (this.store.shouldGenerateDiscountCode(orderNumber)) {
      message = message
        ? `${message}. You qualify for a discount code on your next order!`
        : 'You qualify for a discount code on your next order!';
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      subtotal,
      discountAmount,
      total,
      discountCode,
      message,
    };
  }
}
