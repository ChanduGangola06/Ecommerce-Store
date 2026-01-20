import { Router, Request, Response } from 'express';
import { Store } from '../store/Store';

/**
 * Router for item/product-related endpoints
 */
export function createItemRouter(store: Store): Router {
  const router = Router();

  /**
   * GET /api/items
   * Get all available items
   */
  router.get('/', (req: Request, res: Response) => {
    try {
      const items = store.getItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  /**
   * GET /api/items/:itemId
   * Get a specific item by ID
   */
  router.get('/:itemId', (req: Request, res: Response) => {
    try {
      const { itemId } = req.params;
      const item = store.getItem(itemId);
      if (!item) {
        return res.status(404).json({ error: 'Item not found' });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
