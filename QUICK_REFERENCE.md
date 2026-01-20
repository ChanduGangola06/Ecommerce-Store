# E-Commerce Store API - Quick Reference

## Command Cheat Sheet

### Setup & Installation
```bash
npm install              # Install dependencies
npm run build           # Compile TypeScript
npm run dev             # Start with auto-reload
npm start               # Start production
npm test                # Run tests once
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage
```

### Common cURL Commands

#### Products
```bash
# Get all products
curl http://localhost:3000/api/items

# Get one product
curl http://localhost:3000/api/items/1
```

#### Cart Operations
```bash
# View cart
curl -H "x-user-id: user1" http://localhost:3000/api/cart

# Add item
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user1" \
  -d '{"itemId":"1","quantity":2}'

# Update quantity
curl -X PUT http://localhost:3000/api/cart/items/1 \
  -H "Content-Type: application/json" \
  -H "x-user-id: user1" \
  -d '{"quantity":5}'

# Remove item
curl -X DELETE http://localhost:3000/api/cart/items/1 \
  -H "x-user-id: user1"
```

#### Checkout
```bash
# Without discount
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user1" \
  -d '{}'

# With discount code
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user1" \
  -d '{"discountCode":"DISCOUNT-ABC123"}'
```

#### Admin
```bash
# Generate discount code
curl -X POST http://localhost:3000/api/admin/discount/generate \
  -H "Content-Type: application/json"

# Get statistics
curl http://localhost:3000/api/admin/stats
```

---

## API Endpoints Overview

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/health` | Check API health |
| GET | `/` | Get API info |
| GET | `/api/items` | List products |
| GET | `/api/items/:id` | Get product |
| GET | `/api/cart` | Get cart* |
| POST | `/api/cart/items` | Add to cart* |
| PUT | `/api/cart/items/:id` | Update quantity* |
| DELETE | `/api/cart/items/:id` | Remove item* |
| POST | `/api/checkout` | Checkout* |
| POST | `/api/admin/discount/generate` | Generate code |
| GET | `/api/admin/stats` | Get stats |

*Requires `x-user-id` header

---

## File Structure

```
src/
├── index.ts                    # 🎯 Main app file
├── types/index.ts             # 📋 All interfaces
├── store/Store.ts             # 💾 Data layer
├── services/
│   ├── CartService.ts         # 🛒 Cart logic
│   ├── CheckoutService.ts     # 💳 Order logic
│   ├── DiscountService.ts     # 🎁 Discount logic
│   └── AdminService.ts        # 📊 Stats logic
└── routes/
    ├── itemRoutes.ts          # 📦 Product endpoints
    ├── cartRoutes.ts          # 🛒 Cart endpoints
    ├── checkoutRoutes.ts      # 💳 Checkout endpoint
    └── adminRoutes.ts         # 📊 Admin endpoints
```

---

## Data Models Quick Reference

### Item
```typescript
{
  id: string              // "1", "2", etc
  name: string            // "Laptop", "Mouse"
  price: number           // 999.99
  description?: string    // Optional description
}
```

### Cart
```typescript
{
  userId: string
  items: [
    { itemId: string, quantity: number }
  ]
  createdAt: Date
  updatedAt: Date
}
```

### Order
```typescript
{
  id: string              // UUID
  userId: string
  items: [
    { itemId, name, price, quantity }
  ]
  subtotal: number
  discountAmount: number
  total: number
  discountCode?: string
  orderNumber: number     // 1, 2, 3...
  createdAt: Date
}
```

### DiscountCode
```typescript
{
  code: string            // "DISCOUNT-ABC123"
  discountPercent: 10     // Always 10%
  isUsed: boolean
  createdAt: Date
  usedAt?: Date           // If used
  orderNumber: number     // Which order generated it
}
```

---

## Default Products

| ID | Product | Price |
|----|---------|-------|
| 1 | Laptop | $999.99 |
| 2 | Mouse | $29.99 |
| 3 | Keyboard | $79.99 |
| 4 | Monitor | $299.99 |
| 5 | Headphones | $149.99 |

---

## Environment Variables

```env
PORT=3000                      # Server port
NODE_ENV=development           # dev or production
NTH_ORDER_FOR_DISCOUNT=5       # Every 5th order gets code
```

---

## Testing

```bash
# Run all tests
npm test

# Watch mode (rerun on changes)
npm run test:watch

# Coverage report
npm run test:coverage

# Specific test file
npm test -- CartService.test.ts

# Single test
npm test -- CartService.test.ts -t "should add item"
```

---

## Common Tasks

### Add Item to Cart
```bash
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: myuser" \
  -d '{"itemId":"1","quantity":2}'
```

### View Cart
```bash
curl -H "x-user-id: myuser" http://localhost:3000/api/cart
```

### Process Checkout
```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: myuser" \
  -d '{}'
```

### Check Stats
```bash
curl http://localhost:3000/api/admin/stats
```

---

## Discount Code Rules

- Generated automatically after every **5th order** (configurable)
- Each code gives **10% discount**
- Can be used **only once**
- Valid indefinitely

### Example Timeline (NTH_ORDER_FOR_DISCOUNT=5)

```
Order 1 → No code
Order 2 → No code
Order 3 → No code
Order 4 → No code
Order 5 → ✅ Code generated
Order 6 → No code
...
Order 10 → ✅ Code generated
Order 15 → ✅ Code generated
```

---

## HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Item retrieved |
| 201 | Created | Order created |
| 400 | Bad Request | Invalid item |
| 404 | Not Found | Item not found |
| 500 | Server Error | Unexpected error |

---

## Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "User ID is required" | Missing x-user-id header | Add header: `-H "x-user-id: value"` |
| "Item not found" | Invalid itemId | Check product exists with `/api/items` |
| "Quantity must be > 0" | quantity <= 0 | Use positive number |
| "Cart is empty" | No items added | Add items first |
| "Invalid discount code" | Code doesn't exist | Generate or use valid code |
| "Discount code already used" | Code was redeemed | Use a different code |

---

## Project Commands Quick Lookup

```bash
npm install              → Install dependencies
npm run build           → Compile TypeScript to dist/
npm run dev             → Start with file watchers
npm start               → Start production build
npm test                → Run all tests
npm run test:watch      → Run tests with watchers
npm run test:coverage   → Generate coverage report
```

---

## Key Concepts

### Layered Architecture
```
Routes (HTTP) 
    ↓
Services (Logic)
    ↓
Store (Data)
```

### How Checkout Works
```
1. Get user's cart
2. Validate cart not empty
3. Calculate subtotal
4. Apply discount if provided
5. Create order
6. Clear cart
7. Return order details
```

### How Discounts Work
```
Every 5th order (configurable) gets a code generated
Code: "DISCOUNT-XXXXXXXX"
Discount: 10% off
Usage: One time only
```

---

## Debugging Tips

### Check if Server is Running
```bash
curl http://localhost:3000/health
```

### View All Products
```bash
curl http://localhost:3000/api/items
```

### Clear Old Dependencies
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Check Port Usage
```bash
lsof -i :3000
kill -9 <PID>
```

### View Test Output
```bash
npm test -- --verbose
```

---

## Useful Links

- **API Reference**: See `API_REFERENCE.md`
- **Architecture**: See `ARCHITECTURE.md`
- **Deployment**: See `DEPLOYMENT.md`
- **Developer Guide**: See `DEVELOPER_GUIDE.md`
- **Main Documentation**: See `DOCUMENTATION.md`

---

## Quick Workflow

### Development Loop
```bash
npm run dev          # Terminal 1: Start server
npm run test:watch   # Terminal 2: Watch tests
# Edit code and watch changes
```

### Build & Deploy
```bash
npm run build
npm start
# Or with Docker:
docker build -t api .
docker run -p 3000:3000 api
```

---

## Frequently Asked Questions

**Q: How do I add a new route?**
A: Create `src/routes/newRoutes.ts`, create router function, import in `index.ts`

**Q: How do I add tests?**
A: Create `src/services/Service.test.ts`, write test cases, run `npm test`

**Q: How do I change the port?**
A: Set `PORT=8080` in `.env` or run `PORT=8080 npm start`

**Q: How do I change discount frequency?**
A: Set `NTH_ORDER_FOR_DISCOUNT=10` in `.env` (every 10th order)

**Q: How do I deploy?**
A: See `DEPLOYMENT.md` for Docker, Heroku, AWS, etc.

**Q: How do I debug?**
A: Use `console.log()`, add breakpoints in VS Code (F5), or use `node --inspect`

**Q: What's the database?**
A: Currently in-memory (JavaScript Maps). Add database for production.

---

## Time Estimates

| Task | Time |
|------|------|
| Setup & installation | 5 min |
| Run first test | 2 min |
| Add item to cart | 1 min |
| Complete purchase | 2 min |
| Add new route | 15 min |
| Write tests | 20 min |
| Deploy to Docker | 10 min |

---

## Architecture at a Glance

```
┌────────────────────────────┐
│   Client (Browser/cURL)    │
└────────────┬───────────────┘
             │
        HTTP Request
             │
┌────────────▼───────────────┐
│   Express Routes           │
│   (Handle HTTP)            │
└────────────┬───────────────┘
             │
        Service Call
             │
┌────────────▼───────────────┐
│   Services                 │
│   (Business Logic)         │
└────────────┬───────────────┘
             │
        Data Access
             │
┌────────────▼───────────────┐
│   Store                    │
│   (In-Memory Data)         │
└────────────────────────────┘
```

---

## Performance Notes

- **Lookups**: O(1) via Map objects
- **Cart Operations**: O(n) where n = items in cart
- **Checkout**: O(n) where n = cart items
- **Statistics**: O(m+k) where m = orders, k = discounts
- **Memory**: ~100MB for ~50k orders

---

**Version**: 1.0.0  
**Last Updated**: January 20, 2026  
**For More Info**: See other documentation files in project root
