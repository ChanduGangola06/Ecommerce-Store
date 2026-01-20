import request from 'supertest';
import express from 'express';
import { CartService } from '../services/CartService';
import { Store } from '../store/Store';
import { createCartRouter } from './cartRoutes';

describe('Cart Routes', () => {
  let app: express.Application;
  const userId = 'test-user-123';

  beforeEach(() => {
    app = express();
    app.use(express.json());
    const store = new Store();
    const cartService = new CartService(store);
    app.use('/api/cart', createCartRouter(cartService));
  });

  describe('GET /api/cart', () => {
    it('should return cart for user', async () => {
      const response = await request(app)
        .get('/api/cart')
        .set('x-user-id', userId);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cart');
      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('total');
    });

    it('should return 400 if user ID is missing', async () => {
      const response = await request(app).get('/api/cart');
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('User ID is required');
    });
  });

  describe('POST /api/cart/items', () => {
    it('should add item to cart', async () => {
      const items = new Store().getItems();
      const response = await request(app)
        .post('/api/cart/items')
        .set('x-user-id', userId)
        .send({
          itemId: items[0].id,
          quantity: 2,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('items');
      expect(response.body.items.length).toBe(1);
    });

    it('should return 400 if itemId or quantity is missing', async () => {
      const response = await request(app)
        .post('/api/cart/items')
        .set('x-user-id', userId)
        .send({ itemId: '1' });

      expect(response.status).toBe(400);
    });
  });
});
