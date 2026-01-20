import { Store } from '../store/Store';
import { AdminStatsResponse } from '../types';

/**
 * Service for admin operations
 */
export class AdminService {
  constructor(private store: Store) {}

  /**
   * Get store statistics
   */
  getStatistics(): AdminStatsResponse {
    const stats = this.store.getStatistics();

    return {
      totalItemsPurchased: stats.totalItemsPurchased,
      totalPurchaseAmount: stats.totalPurchaseAmount,
      discountCodes: stats.discountCodes.map(dc => ({
        code: dc.code,
        discountPercent: dc.discountPercent,
        isUsed: dc.isUsed,
        createdAt: dc.createdAt,
        usedAt: dc.usedAt,
        orderNumber: dc.orderNumber,
      })),
      totalDiscountAmount: stats.totalDiscountAmount,
    };
  }
}
