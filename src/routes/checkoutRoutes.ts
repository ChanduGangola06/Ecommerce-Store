import { Router, Request, Response } from 'express';
import { CheckoutService } from '../services/CheckoutService';
import { CheckoutRequest } from '../types';

/**
 * Router for checkout-related endpoints
 */
export function createCheckoutRouter(checkoutService: CheckoutService): Router {
  const router = Router();

  /**
   * POST /api/checkout
   * Process checkout for the current user's cart
   */
  router.post('/', (req: Request, res: Response) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required in x-user-id header' });
      }

      const request: CheckoutRequest = req.body || {};
      const result = checkoutService.checkout(userId, request);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  return router;
}
