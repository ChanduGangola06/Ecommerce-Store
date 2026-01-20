import { Store } from '../store/Store';
import { DiscountCode } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for managing discount codes
 */
export class DiscountService {
  constructor(private store: Store) {}

  /**
   * Generate a discount code if the nth order condition is satisfied
   * Returns the generated code or null if condition not met
   */
  generateDiscountCode(): DiscountCode | null {
    const allOrders = this.store.getAllOrders();
    const lastOrder = allOrders.length > 0
      ? allOrders.reduce((latest, order) =>
          order.orderNumber > latest.orderNumber ? order : latest
        )
      : null;

    if (!lastOrder) {
      return null; // No orders yet
    }

    // Check if the last order qualifies for discount code generation
    if (!this.store.shouldGenerateDiscountCode(lastOrder.orderNumber)) {
      return null; // Condition not satisfied
    }

    // Check if a discount code was already generated for this order number
    const existingCode = this.store
      .getAllDiscountCodes()
      .find(dc => dc.orderNumber === lastOrder.orderNumber);

    if (existingCode) {
      return existingCode; // Already generated
    }

    // Generate new discount code
    const code = `DISCOUNT-${uuidv4().substring(0, 8).toUpperCase()}`;
    const discountCode: DiscountCode = {
      code,
      discountPercent: 10,
      isUsed: false,
      createdAt: new Date(),
      orderNumber: lastOrder.orderNumber,
    };

    this.store.addDiscountCode(discountCode);
    return discountCode;
  }

  /**
   * Get all discount codes
   */
  getAllDiscountCodes(): DiscountCode[] {
    return this.store.getAllDiscountCodes();
  }

  /**
   * Get the next available discount code
   */
  getNextAvailableDiscountCode(): DiscountCode | undefined {
    return this.store.getNextAvailableDiscountCode();
  }
}
