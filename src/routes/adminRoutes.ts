import { Router, Request, Response } from 'express';
import { DiscountService } from '../services/DiscountService';
import { AdminService } from '../services/AdminService';

/**
 * Router for admin-related endpoints
 */
export function createAdminRouter(
  discountService: DiscountService,
  adminService: AdminService
): Router {
  const router = Router();

  /**
   * POST /api/admin/discount/generate
   * Generate a discount code if the nth order condition is satisfied
   */
  router.post('/discount/generate', (req: Request, res: Response) => {
    try {
      const discountCode = discountService.generateDiscountCode();
      if (!discountCode) {
        return res.status(400).json({
          error: 'Discount code cannot be generated. The nth order condition is not satisfied.',
        });
      }
      res.status(201).json(discountCode);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  /**
   * GET /api/admin/stats
   * Get store statistics
   */
  router.get('/stats', (req: Request, res: Response) => {
    try {
      const stats = adminService.getStatistics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
