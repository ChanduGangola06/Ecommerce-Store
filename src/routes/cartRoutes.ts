import { Router, Request, Response } from 'express';
import { CartService } from '../services/CartService';
import { AddToCartRequest } from '../types';

/**
 * Router for cart-related endpoints
 */
export function createCartRouter(cartService: CartService): Router {
  const router = Router();

  /**
   * GET /api/cart
   * Get the current user's cart
   */
  router.get('/', (req: Request, res: Response) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required in x-user-id header' });
      }

      const cartData = cartService.getCart(userId);
      res.json(cartData);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  /**
   * POST /api/cart/items
   * Add an item to the cart
   */
  router.post('/items', (req: Request, res: Response) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required in x-user-id header' });
      }

      const request: AddToCartRequest = req.body;
      if (!request.itemId || !request.quantity) {
        return res.status(400).json({ error: 'itemId and quantity are required' });
      }

      const cart = cartService.addToCart(userId, request);
      res.status(201).json(cart);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  /**
   * PUT /api/cart/items/:itemId
   * Update item quantity in cart
   */
  router.put('/items/:itemId', (req: Request, res: Response) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required in x-user-id header' });
      }

      const { itemId } = req.params;
      const { quantity } = req.body;

      if (!quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Valid quantity is required' });
      }

      const cart = cartService.updateCartItem(userId, itemId, quantity);
      res.json(cart);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  /**
   * DELETE /api/cart/items/:itemId
   * Remove an item from cart
   */
  router.delete('/items/:itemId', (req: Request, res: Response) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required in x-user-id header' });
      }

      const { itemId } = req.params;
      const cart = cartService.removeFromCart(userId, itemId);
      res.json(cart);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  return router;
}
