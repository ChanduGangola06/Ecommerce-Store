import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { Store } from './store/Store';
import { CartService } from './services/CartService';
import { CheckoutService } from './services/CheckoutService';
import { DiscountService } from './services/DiscountService';
import { AdminService } from './services/AdminService';
import { createCartRouter } from './routes/cartRoutes';
import { createCheckoutRouter } from './routes/checkoutRoutes';
import { createAdminRouter } from './routes/adminRoutes';
import { createItemRouter } from './routes/itemRoutes';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Initialize store and services
// Default: every 5th order gets a discount code
const nthOrderForDiscount = parseInt(process.env.NTH_ORDER_FOR_DISCOUNT || '5', 10);
const store = new Store(nthOrderForDiscount);
const cartService = new CartService(store);
const checkoutService = new CheckoutService(store);
const discountService = new DiscountService(store);
const adminService = new AdminService(store);

// Routes
app.use('/api/items', createItemRouter(store));
app.use('/api/cart', createCartRouter(cartService));
app.use('/api/checkout', createCheckoutRouter(checkoutService));
app.use('/api/admin', createAdminRouter(discountService, adminService));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'E-commerce API is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'E-commerce Store API',
    version: '1.0.0',
    endpoints: {
      items: '/api/items',
      cart: '/api/cart',
      checkout: '/api/checkout',
      admin: '/api/admin',
    },
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📦 Every ${nthOrderForDiscount}th order qualifies for a discount code`);
});

export default app;
