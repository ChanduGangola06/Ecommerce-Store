# E-Commerce Store API - Developer Guide

## Quick Start for Developers

### 5-Minute Setup

```bash
# 1. Install dependencies
npm install

# 2. Build the project
npm run build

# 3. Start development server
npm run dev

# 4. In another terminal, run tests
npm test

# 5. Open browser to http://localhost:3000
```

---

## Development Workflow

### Daily Development Tasks

#### 1. Starting Development

```bash
# Start development server with auto-reload
npm run dev

# Output will show:
# 🚀 Server is running on http://localhost:3000
# 📦 Every 5th order qualifies for a discount code
```

#### 2. Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run specific test file
npm test -- CartService.test.ts

# Run with coverage report
npm run test:coverage
```

#### 3. Building for Production

```bash
# Compile TypeScript to JavaScript
npm run build

# Output generated in dist/ directory
ls dist/
```

---

## Project Structure Understanding

### Directory Tree

```
ecommerce-store/
├── src/
│   ├── index.ts                 # 🎯 Entry point - App initialization
│   ├── types/
│   │   └── index.ts             # 📋 All TypeScript interfaces
│   ├── store/
│   │   ├── Store.ts             # 💾 Data persistence layer
│   │   └── Store.test.ts        # ✅ Store tests
│   ├── services/
│   │   ├── CartService.ts       # 🛒 Cart management
│   │   ├── CartService.test.ts
│   │   ├── CheckoutService.ts   # 💳 Order processing
│   │   ├── CheckoutService.test.ts
│   │   ├── DiscountService.ts   # 🎁 Discount codes
│   │   ├── DiscountService.test.ts
│   │   ├── AdminService.ts      # 📊 Statistics
│   │   └── AdminService.test.ts
│   └── routes/
│       ├── itemRoutes.ts        # 📦 GET /api/items
│       ├── cartRoutes.ts        # 🛒 /api/cart endpoints
│       ├── cartRoutes.test.ts
│       ├── checkoutRoutes.ts    # 💳 POST /api/checkout
│       └── adminRoutes.ts       # 📊 /api/admin endpoints
├── dist/                        # 📤 Compiled JavaScript (generated)
├── public/
│   └── index.html              # 🌐 Static frontend (optional)
├── .env                        # ⚙️ Environment variables
├── .gitignore
├── package.json                # 📦 Dependencies
├── tsconfig.json               # 🔧 TypeScript config
├── jest.config.js              # ✅ Jest test config
├── DOCUMENTATION.md            # 📖 Main documentation
├── API_REFERENCE.md            # 🔗 API endpoints reference
├── ARCHITECTURE.md             # 🏗️ System architecture
└── DEPLOYMENT.md               # 🚀 Deployment guide
```

### What Each File Does

| File | Purpose | When to Edit |
|------|---------|--------------|
| `index.ts` | Initialize Express app, setup routes | Adding new endpoints |
| `Store.ts` | Manage all data in memory | Adding new data type |
| `*Service.ts` | Business logic for features | Implementing features |
| `*Routes.ts` | HTTP endpoints | Adding/modifying APIs |
| `types/index.ts` | TypeScript interfaces | Defining data models |
| `.env` | Configuration | Changing settings |
| `package.json` | Dependencies & scripts | Adding libraries |

---

## Making Changes

### Adding a New Route

**Step 1: Create the Route File**

Create `src/routes/couponRoutes.ts`:

```typescript
import { Router, Request, Response } from 'express';

export function createCouponRouter(): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    try {
      // Your logic here
      res.json({ message: 'Coupon list' });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
}
```

**Step 2: Register in Main App**

Edit `src/index.ts`:

```typescript
import { createCouponRouter } from './routes/couponRoutes';

// Add this line after other route registrations
app.use('/api/coupons', createCouponRouter());
```

**Step 3: Test It**

```bash
curl http://localhost:3000/api/coupons
```

### Adding a New Service

**Step 1: Create the Service Class**

Create `src/services/CouponService.ts`:

```typescript
import { Store } from '../store/Store';

export class CouponService {
  constructor(private store: Store) {}

  validateCoupon(code: string): boolean {
    // Business logic here
    return code.length > 0;
  }
}
```

**Step 2: Create Tests**

Create `src/services/CouponService.test.ts`:

```typescript
import { CouponService } from './CouponService';
import { Store } from '../store/Store';

describe('CouponService', () => {
  let couponService: CouponService;
  let store: Store;

  beforeEach(() => {
    store = new Store();
    couponService = new CouponService(store);
  });

  test('should validate coupon code', () => {
    expect(couponService.validateCoupon('VALID')).toBe(true);
    expect(couponService.validateCoupon('')).toBe(false);
  });
});
```

**Step 3: Use in Routes**

```typescript
import { CouponService } from '../services/CouponService';

const couponService = new CouponService(store);
app.use('/api/coupons', createCouponRouter(couponService));
```

### Adding a New Data Type

**Step 1: Define in Types**

Edit `src/types/index.ts`:

```typescript
export interface Coupon {
  code: string;
  discountPercent: number;
  minPurchaseAmount: number;
  expiryDate: Date;
}
```

**Step 2: Add to Store**

Edit `src/store/Store.ts`:

```typescript
private coupons: Map<string, Coupon> = new Map();

addCoupon(coupon: Coupon): void {
  this.coupons.set(coupon.code, coupon);
}

getCoupon(code: string): Coupon | undefined {
  return this.coupons.get(code);
}
```

**Step 3: Use in Service**

```typescript
export class CouponService {
  validateCoupon(code: string): Coupon | null {
    const coupon = this.store.getCoupon(code);
    if (!coupon || new Date() > coupon.expiryDate) {
      return null;
    }
    return coupon;
  }
}
```

---

## Testing

### Test Files Location

```
src/
├── store/
│   ├── Store.ts
│   └── Store.test.ts          ← Unit tests
├── services/
│   ├── CartService.ts
│   ├── CartService.test.ts    ← Unit tests
│   ├── CheckoutService.ts
│   └── CheckoutService.test.ts
└── routes/
    ├── cartRoutes.ts
    └── cartRoutes.test.ts     ← Integration tests
```

### Writing a Simple Test

```typescript
import { CartService } from './CartService';
import { Store } from '../store/Store';

describe('CartService', () => {
  let service: CartService;
  let store: Store;

  // Setup before each test
  beforeEach(() => {
    store = new Store();
    service = new CartService(store);
  });

  // Individual test
  test('should add item to cart', () => {
    const cart = service.addToCart('user1', {
      itemId: '1',
      quantity: 2,
    });

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(2);
  });

  // Test error handling
  test('should throw error for invalid item', () => {
    expect(() => {
      service.addToCart('user1', {
        itemId: 'invalid',
        quantity: 1,
      });
    }).toThrow('Item with ID invalid not found');
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run in watch mode (auto re-run on changes)
npm run test:watch

# Run specific test file
npm test -- CartService.test.ts

# Run with coverage
npm run test:coverage

# See coverage report
open coverage/lcov-report/index.html
```

### Test Coverage Goals

```
Statements   : 90%+ 
Branches     : 85%+
Functions    : 90%+
Lines        : 90%+
```

---

## Code Style & Best Practices

### TypeScript Best Practices

**✅ DO:**
```typescript
// Use interfaces for structures
interface Product {
  id: string;
  name: string;
}

// Use const for variables
const productId: string = '123';

// Use explicit return types
function getProduct(id: string): Product | undefined {
  return store.getItem(id);
}

// Use strict null checks
const item = store.getItem(id);
if (!item) {
  throw new Error('Not found');
}
```

**❌ DON'T:**
```typescript
// Don't use `any` type
const value: any = store.getItem(id);

// Don't ignore errors silently
try {
  someOperation();
} catch (e) {
  // Don't do this!
}

// Don't use loose equality
if (quantity == 0) { }  // Use ===

// Don't use var
var productId = '123';  // Use const or let
```

### File Organization

**Single Responsibility:**
```
✅ CartService: Only manages cart
❌ CartService: Manages cart AND checkout AND discounts
```

**Clear Naming:**
```typescript
// ✅ Clear
function validateCartItem(item: CartItem): boolean { }

// ❌ Unclear
function check(x: any): boolean { }
```

**Error Handling:**
```typescript
// ✅ Throw descriptive errors
if (!item) {
  throw new Error(`Item with ID ${itemId} not found`);
}

// ❌ Generic errors
if (!item) {
  throw new Error('Error');
}
```

### Comments & Documentation

```typescript
/**
 * Adds an item to the user's shopping cart
 * @param userId - Unique user identifier
 * @param request - Request with itemId and quantity
 * @returns Updated cart object
 * @throws Error if item not found or quantity invalid
 */
public addToCart(userId: string, request: AddToCartRequest): Cart {
  // Validate item exists before adding
  const item = this.store.getItem(request.itemId);
  if (!item) {
    throw new Error(`Item with ID ${request.itemId} not found`);
  }

  // Get or create cart for user
  const cart = this.store.getOrCreateCart(userId);
  
  // Rest of implementation...
}
```

---

## Debugging

### Debug in VS Code

**Step 1: Create `.vscode/launch.json`**

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Server",
      "skipFiles": ["<node_internals>/**"],
      "program": "${workspaceFolder}/src/index.ts",
      "preLaunchTask": "tsc: build",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

**Step 2: Set Breakpoints**
- Click line number to add breakpoint

**Step 3: Start Debugger**
- Press F5 or click Debug → Start Debugging

**Step 4: Inspect Variables**
- Hover over variables to see values
- Use Debug Console to evaluate expressions

### Console Logging

```typescript
// Info level
console.log('Cart updated for user:', userId);

// Debug level
console.debug('Item details:', { id, price, name });

// Warning level
console.warn('Unusual quantity requested:', quantity);

// Error level
console.error('Checkout failed:', error);
```

### Using Node Inspector

```bash
# Start with inspector
node --inspect dist/index.js

# Or for debugging from start
node --inspect-brk dist/index.js

# Then open chrome://inspect in Chrome
```

---

## Common Development Tasks

### Task: Fix a Bug

```bash
# 1. Create a test that fails (demonstrates the bug)
# 2. Run test to confirm it fails
npm test

# 3. Fix the bug in the code
# 4. Run test again to verify it passes
npm test

# 5. Commit the fix
git add .
git commit -m "Fix: [description of what was fixed]"
```

### Task: Add a Feature

```bash
# 1. Create types for new data
# 2. Create service to handle logic
# 3. Create routes to expose API
# 4. Write tests for all three
# 5. Update documentation
# 6. Test manually with cURL

# Example: Adding gift cards feature
npm test -- "GiftCard" --watch
# Watch tests while developing...
npm run dev
# Keep testing as you code...
```

### Task: Update Dependencies

```bash
# Check for updates
npm outdated

# Update to latest versions
npm update

# Or update specific package
npm install package-name@latest

# Run tests to ensure compatibility
npm test
```

### Task: Publish to npm (Optional)

```bash
# Update version in package.json
# e.g., 1.0.0 → 1.0.1

npm run build
npm test

# Login to npm
npm login

# Publish
npm publish
```

---

## Git Workflow

### Basic Git Commands

```bash
# Check status
git status

# See what changed
git diff

# Stage changes
git add src/services/CartService.ts
git add .  # All changes

# Commit changes
git commit -m "feat: add new cart feature"

# Push to repository
git push origin main

# Create a new branch
git checkout -b feature/gift-cards

# Switch branches
git checkout main
git checkout feature/gift-cards

# Merge branch
git checkout main
git merge feature/gift-cards
```

### Commit Message Format

```
feat: add new feature
fix: fix a bug
docs: update documentation
refactor: improve code without changing behavior
test: add or update tests
chore: update dependencies
```

---

## Performance Profiling

### CPU Profiling

```bash
# Generate CPU profile
node --prof dist/index.js

# Process the profile
node --prof-process isolate-*.log > profile.txt

# View results
cat profile.txt
```

### Memory Profiling

```typescript
// Add memory tracking
setInterval(() => {
  const mem = process.memoryUsage();
  console.log({
    rss: `${Math.round(mem.rss / 1024 / 1024)} MB`,
    heapTotal: `${Math.round(mem.heapTotal / 1024 / 1024)} MB`,
    heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024)} MB`,
  });
}, 5000);
```

---

## IDE Setup

### VS Code Extensions (Recommended)

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "orta.vscode-jest",
    "eamodio.gitlens"
  ]
}
```

**Install:**
```bash
# Create .vscode/extensions.json with above content
# Then in VS Code, Extensions → Other Commands → Install Recommendations
```

### VS Code Settings

`.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

---

## Environment Variables for Development

**Create `.env.local`** (not committed to git):

```env
# Development-specific settings
PORT=3000
NODE_ENV=development
NTH_ORDER_FOR_DISCOUNT=2
LOG_LEVEL=debug

# Optional: Database (when added)
DATABASE_URL=postgresql://localhost:5432/ecommerce_dev

# Optional: External services
STRIPE_API_KEY=sk_test_...
SENDGRID_API_KEY=SG.test...
```

---

## Troubleshooting

### Issue: Tests failing after code change

```bash
# Clear Jest cache
npm test -- --clearCache

# Run with verbose output
npm test -- --verbose

# Run single test
npm test -- CartService.test.ts
```

### Issue: TypeScript compilation errors

```bash
# Check all errors
npx tsc --noEmit

# Rebuild
npm run build

# Check node_modules
rm -rf node_modules
npm install
npm run build
```

### Issue: Port already in use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Issue: Module not found

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Clear TypeScript cache
rm -rf dist
npm run build
```

---

## Learning Resources

### Understanding the Codebase

1. **Start with `index.ts`**
   - Understand app initialization
   - See how services are connected

2. **Study Store.ts**
   - Learn how data is stored
   - Understand the data model

3. **Read Services**
   - CartService: See how business logic works
   - CheckoutService: Understand order processing
   - DiscountService: Learn discount generation

4. **Review Routes**
   - See how HTTP maps to services
   - Understand request/response handling

5. **Read Tests**
   - Tests show expected behavior
   - Learn edge cases

### Key Concepts

- **Layered Architecture**: Routes → Services → Store
- **Dependency Injection**: Services receive Store
- **Type Safety**: TypeScript interfaces for all data
- **Error Handling**: Consistent error throwing and catching
- **In-Memory Storage**: Maps for O(1) lookups

---

## Additional Resources

### Documentation Files
- [DOCUMENTATION.md](./DOCUMENTATION.md) - Complete guide
- [API_REFERENCE.md](./API_REFERENCE.md) - All endpoints
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide

### External Resources
- [Express.js Docs](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Jest Testing](https://jestjs.io/)
- [Node.js Best Practices](https://nodejs.org/en/docs/guides/)

---

## Getting Help

### Debugging Steps

1. **Read the error message carefully**
2. **Check the stack trace**
3. **Look at related tests**
4. **Check the API reference**
5. **Search the documentation**
6. **Add console logs**
7. **Use debugger**
8. **Ask team members**

### Where to Look for Answers

| Question | Where to Look |
|----------|----------------|
| How do I add an item to cart? | `src/services/CartService.ts`, `CartService.test.ts` |
| What's the checkout API? | `API_REFERENCE.md`, `src/routes/checkoutRoutes.ts` |
| How is data stored? | `src/store/Store.ts`, `ARCHITECTURE.md` |
| How do I test? | Any `.test.ts` file, `package.json` scripts |
| How do I deploy? | `DEPLOYMENT.md` |

---

**Happy Coding! 🚀**

*For questions or issues, refer to the main [DOCUMENTATION.md](./DOCUMENTATION.md)*

**Last Updated**: January 20, 2026  
**Version**: 1.0.0
