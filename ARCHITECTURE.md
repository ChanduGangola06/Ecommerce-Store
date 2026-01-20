# E-Commerce Store API - Architecture Documentation

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Patterns](#architecture-patterns)
3. [Component Diagram](#component-diagram)
4. [Data Flow](#data-flow)
5. [Class Relationships](#class-relationships)
6. [Design Decisions](#design-decisions)
7. [Scalability Considerations](#scalability-considerations)
8. [Security Architecture](#security-architecture)

---

## System Overview

The E-Commerce Store API is built using a **layered architecture** pattern with clear separation of concerns:

```
Client Applications
        ↓
   [Express Routes]      ← HTTP Request/Response Layer
        ↓
   [Services]            ← Business Logic Layer
        ↓
   [Store]               ← Data Persistence Layer
```

### Key Principles

- **Separation of Concerns**: Each layer has distinct responsibilities
- **Type Safety**: Full TypeScript implementation for compile-time checking
- **Error Handling**: Consistent error handling across layers
- **Testability**: Each component can be tested independently
- **Reusability**: Services are injectable and reusable

---

## Architecture Patterns

### 1. Layered Architecture

The application is organized in horizontal layers, each with specific responsibilities:

```
┌─────────────────────────────────────────┐
│         HTTP/Express Layer              │
│    (Routes, Controllers, Middleware)    │
│                                         │
│  - Handle HTTP requests                 │
│  - Validate input                       │
│  - Route to services                    │
│  - Return responses                     │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│      Business Logic Layer               │
│          (Services)                     │
│                                         │
│  - CartService                          │
│  - CheckoutService                      │
│  - DiscountService                      │
│  - AdminService                         │
│                                         │
│  Process business rules & workflows     │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│    Data Persistence Layer               │
│         (Store)                         │
│                                         │
│  - Items (Map)                          │
│  - Carts (Map)                          │
│  - Orders (Map)                         │
│  - Discount Codes (Map)                 │
│                                         │
│  CRUD operations for all entities       │
└─────────────────────────────────────────┘
```

### 2. Dependency Injection

Services depend on the Store, which is injected at initialization:

```typescript
// In index.ts
const store = new Store(nthOrderForDiscount);
const cartService = new CartService(store);
const checkoutService = new CheckoutService(store);

// Services automatically have access to Store methods
```

**Benefits:**
- Loose coupling between components
- Easy to mock Store for testing
- Single source of truth for data

### 3. Factory Pattern

Routes are created using factory functions:

```typescript
// Factory function returns configured router
export function createCartRouter(cartService: CartService): Router {
  const router = Router();
  // Configure routes
  return router;
}

// Usage in main app
app.use('/api/cart', createCartRouter(cartService));
```

**Benefits:**
- Clean separation of configuration
- Reusable route creation logic
- Easy to test with different service instances

### 4. Service Locator (Simplified)

The Store acts as a centralized data accessor:

```typescript
// All services access data through Store
class CartService {
  constructor(private store: Store) {}
  
  addToCart(userId: string, request: AddToCartRequest) {
    const item = this.store.getItem(itemId);
    const cart = this.store.getOrCreateCart(userId);
    return this.store.updateCart(userId, items);
  }
}
```

---

## Component Diagram

### High-Level Components

```
┌─────────────────────────────────────────────────────────┐
│                   Express Application                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │  Item Routes     │  │  Cart Routes     │            │
│  │  - GET /items    │  │  - GET /cart     │            │
│  │  - GET /items/:id│  │  - POST /items   │            │
│  └────────┬─────────┘  │  - PUT /items/:id│            │
│           │            │  - DELETE /items │            │
│           │            └────────┬─────────┘            │
│  ┌────────▼─────────┐  ┌────────▼─────────┐            │
│  │ Checkout Routes  │  │  Admin Routes    │            │
│  │ - POST /checkout │  │ - POST /discount │            │
│  └────────┬─────────┘  │ - GET /stats     │            │
│           │            └────────┬─────────┘            │
│           └────────────┬────────┘                       │
│                        │                                │
├─────────────────────────┼───────────────────────────────┤
│                        │                                │
│  ┌──────────────────────▼──────────────────┐           │
│  │         CartService                     │           │
│  │ • addToCart()                           │           │
│  │ • removeFromCart()                      │           │
│  │ • getCart()                             │           │
│  │ • updateCartItem()                      │           │
│  └──────────┬──────────────────────────────┘           │
│             │                                           │
│  ┌──────────▼──────────────────────────────┐           │
│  │         CheckoutService                 │           │
│  │ • checkout()                            │           │
│  └──────────┬──────────────────────────────┘           │
│             │                                           │
│  ┌──────────▼──────────────────────────────┐           │
│  │         DiscountService                 │           │
│  │ • generateDiscountCode()                │           │
│  │ • getAllDiscountCodes()                 │           │
│  │ • getNextAvailableDiscountCode()        │           │
│  └──────────┬──────────────────────────────┘           │
│             │                                           │
│  ┌──────────▼──────────────────────────────┐           │
│  │         AdminService                    │           │
│  │ • getStatistics()                       │           │
│  └──────────┬──────────────────────────────┘           │
│             │                                           │
├─────────────┼───────────────────────────────────────────┤
│             │                                           │
│  ┌──────────▼───────────────────────────────────────┐  │
│  │              Store (Data Layer)                  │  │
│  │ ┌────────────────────────────────────────────┐  │  │
│  │ │  items: Map<string, Item>                  │  │  │
│  │ │  carts: Map<string, Cart>                  │  │  │
│  │ │  orders: Map<string, Order>                │  │  │
│  │ │  discountCodes: Map<string, DiscountCode>  │  │  │
│  │ │  orderCounter: number                      │  │  │
│  │ └────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
│             │                                         │
└─────────────┼─────────────────────────────────────────┘
              │
         [In-Memory Storage]
```

### Component Details

#### Routes Layer
- **Responsibility**: Handle HTTP requests and responses
- **Components**: 
  - `cartRoutes.ts`
  - `checkoutRoutes.ts`
  - `itemRoutes.ts`
  - `adminRoutes.ts`
- **Pattern**: Factory functions returning Express Routers

#### Services Layer
- **Responsibility**: Implement business logic and domain rules
- **Components**:
  - `CartService`: Cart management
  - `CheckoutService`: Order processing
  - `DiscountService`: Discount generation and retrieval
  - `AdminService`: Statistics and reporting
- **Pattern**: Class-based services with Store injection

#### Store Layer
- **Responsibility**: Data persistence and retrieval
- **Components**:
  - `Store.ts`: Central data repository
- **Pattern**: Singleton-like pattern with in-memory storage

---

## Data Flow

### Complete Purchase Flow

```
User Request (POST /api/checkout)
        ↓
[Routes Layer]
  ├─ Extract x-user-id header
  ├─ Validate request body
  └─ Call checkoutService.checkout()
        ↓
[Services Layer - CheckoutService]
  ├─ Get user's cart from Store
  ├─ Validate cart not empty
  ├─ Calculate item prices via Store.getItem()
  ├─ Validate discount code if provided
  │  └─ Call Store.getDiscountCode()
  │  └─ Call Store.markDiscountCodeAsUsed()
  ├─ Create Order object
  ├─ Call Store.createOrder()
  ├─ Call Store.clearCart()
  └─ Return CheckoutResponse
        ↓
[Routes Layer]
  └─ Return 201 Created with order details
        ↓
User Response (Order confirmation)
```

### Add to Cart Flow

```
User Request (POST /api/cart/items)
        ↓
[Routes Layer]
  ├─ Extract x-user-id header
  ├─ Validate itemId & quantity
  └─ Call cartService.addToCart()
        ↓
[Services Layer - CartService]
  ├─ Validate item exists via Store.getItem()
  ├─ Validate quantity > 0
  ├─ Get or create cart via Store.getOrCreateCart()
  ├─ Check if item already in cart
  ├─ Add or update item
  ├─ Call Store.updateCart()
  └─ Return updated Cart
        ↓
[Routes Layer]
  └─ Return 201 Created with cart state
        ↓
User Response (Updated cart)
```

### Discount Generation Flow

```
Time-based Event (After Order #5, 10, 15, ...)
        ↓
Admin calls (POST /api/admin/discount/generate)
        ↓
[Routes Layer]
  └─ Call discountService.generateDiscountCode()
        ↓
[Services Layer - DiscountService]
  ├─ Get all orders via Store.getAllOrders()
  ├─ Find last order
  ├─ Check if order number is multiple of nthOrderForDiscount
  ├─ Check if code already exists for this order
  ├─ Generate unique code (UUID-based)
  ├─ Create DiscountCode object with:
  │  ├─ Unique code
  │  ├─ 10% discount
  │  ├─ Order number reference
  │  └─ Creation timestamp
  ├─ Call Store.addDiscountCode()
  └─ Return DiscountCode
        ↓
[Routes Layer]
  └─ Return 201 Created with code details
        ↓
User/Admin Response (New discount code)
```

---

## Class Relationships

### UML Simplified Diagram

```
┌────────────────────┐
│     Express        │
│   (Main App)       │
└─────────┬──────────┘
          │ instantiates
          ↓
┌─────────────────────────────────────────┐
│          Dependencies                   │
│ • Store (singleton)                     │
│ • CartService                           │
│ • CheckoutService                       │
│ • DiscountService                       │
│ • AdminService                          │
└──────────────────┬──────────────────────┘
                   │
        ┌──────────┴──────────┐
        ↓                     ↓
    ┌───────┐            ┌────────┐
    │Store  │◄───────────┤Service │
    └───────┘ depends on  └────────┘
        │
        ├─ getItem()
        ├─ getCart()
        ├─ updateCart()
        ├─ createOrder()
        ├─ getDiscountCode()
        ├─ addDiscountCode()
        └─ markDiscountCodeAsUsed()

    ┌────────────────┐
    │CartService     │
    ├────────────────┤
    │+ addToCart()   │
    │+ getCart()     │
    │+ removeFromCart
    │+ updateCartItem
    └────────────────┘
    
    ┌────────────────────┐
    │CheckoutService     │
    ├────────────────────┤
    │+ checkout()        │
    └────────────────────┘
    
    ┌────────────────────────┐
    │DiscountService         │
    ├────────────────────────┤
    │+ generateDiscountCode() │
    │+ getAllDiscountCodes()  │
    │+ getNextAvailableCode()│
    └────────────────────────┘
    
    ┌─────────────────┐
    │AdminService     │
    ├─────────────────┤
    │+ getStatistics()│
    └─────────────────┘
```

### Interface Relationships

```
Routes use Request/Response interfaces
        ↓
┌──────────────────────────┐
│ AddToCartRequest         │
│ CheckoutRequest          │
│ CheckoutResponse         │
└──────────────────────────┘
        ↓
Services process domain entities
        ↓
┌──────────────────────────┐
│ Item                     │
│ Cart                     │
│ CartItem                 │
│ Order                    │
│ DiscountCode             │
│ AdminStatsResponse       │
└──────────────────────────┘
        ↓
Store manages all entities
```

---

## Design Decisions

### 1. In-Memory Storage

**Decision**: Use JavaScript `Map` objects for data storage instead of a database.

**Rationale**:
- Simple to understand and implement
- No external dependencies needed
- Perfect for learning/demo purposes
- Fast O(1) lookups by key

**Trade-offs**:
- ❌ Data lost on restart
- ❌ Not suitable for production
- ❌ No persistence across instances
- ✅ Lightweight and fast

**Future**: Replace with PostgreSQL, MongoDB, etc.

### 2. User Identification via Header

**Decision**: Use `x-user-id` header instead of authentication tokens.

**Rationale**:
- Simple to implement
- Easy to test with cURL
- No session management needed
- Clear user context

**Trade-offs**:
- ❌ Not secure for production
- ❌ No authentication validation
- ✅ Easy for API testing
- ✅ Lightweight

**Future**: Implement JWT or OAuth2

### 3. Sequential Order Numbers

**Decision**: Maintain an `orderCounter` to assign sequential order numbers.

**Rationale**:
- Easier for humans to track orders
- Required for discount code frequency logic
- Provides clear order sequence

**Code**:
```typescript
private orderCounter: number = 0;

getNextOrderNumber(): number {
  return ++this.orderCounter;
}
```

### 4. Discount Code Generation Frequency

**Decision**: Generate discount codes on every nth order (default: 5).

**Rationale**:
- Loyalty reward system
- Configurable via environment variable
- Encourages repeat purchases

**Logic**:
```typescript
shouldGenerateDiscountCode(orderNumber: number): boolean {
  return orderNumber % this.nthOrderForDiscount === 0;
}
```

### 5. Service Layer Pattern

**Decision**: Implement explicit Service classes instead of inline route handlers.

**Rationale**:
- Business logic separated from HTTP concerns
- Services are reusable and testable
- Easy to understand domain logic
- Easier to refactor later

**Structure**:
```
Routes (HTTP) → Services (Logic) → Store (Data)
```

---

## Scalability Considerations

### Current Limitations

1. **In-Memory Storage**
   - Limited by server RAM
   - Data lost on crash/restart
   - Not suitable for multi-instance deployments

2. **Single Process**
   - No horizontal scaling
   - No load balancing

3. **No Caching**
   - Recalculates stats on every request
   - No product catalog caching

### Scaling Strategies

#### Phase 1: Database Integration
```
Current:  [In-Memory Store]
Future:   [Express] → [Services] → [PostgreSQL]
```

**Benefits**:
- Persistent data
- Multi-instance deployment
- Backup and recovery

#### Phase 2: Caching Layer
```
[Express] → [Redis Cache] → [PostgreSQL]
```

**Benefits**:
- Reduced database queries
- Faster product lookups
- Better performance

#### Phase 3: Microservices
```
[API Gateway]
    ↓
┌───┴─────┬──────────┬────────────┐
│         │          │            │
↓         ↓          ↓            ↓
[Cart]  [Order]  [Discount]  [Product]
Service Service   Service      Service
```

#### Phase 4: Message Queue
```
[Express] → [Kafka/RabbitMQ] → [Services]
                    ↓
              [Analytics Service]
              [Notification Service]
```

---

## Security Architecture

### Current Security Measures

1. **CORS Enabled**
   ```typescript
   app.use(cors());
   ```

2. **Input Validation**
   - Routes validate request data
   - Services validate business rules

3. **Error Handling**
   - Errors don't expose internal state
   - Consistent error format

### Security Gaps (Production Concerns)

| Issue | Current | Recommended |
|-------|---------|-------------|
| Authentication | None | JWT / OAuth2 |
| Authorization | None | Role-based access |
| Data Validation | Basic | Joi / Zod validation |
| Rate Limiting | None | express-rate-limit |
| HTTPS | No | Enable in production |
| Input Sanitization | Minimal | Helmet.js |
| SQL Injection | N/A (In-mem) | Prepared statements |
| CORS | Allow All | Whitelist origins |

### Recommended Security Enhancements

```typescript
// 1. Add authentication
import jwt from 'jsonwebtoken';

// 2. Add validation middleware
import { celebrate, Joi } from 'celebrate';

// 3. Add helmet for HTTP headers
import helmet from 'helmet';
app.use(helmet());

// 4. Add rate limiting
import rateLimit from 'express-rate-limit';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

// 5. Restrict CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}));

// 6. Add request logging
import morgan from 'morgan';
app.use(morgan('combined'));
```

---

## Performance Architecture

### Request Processing Pipeline

```
Request
   ↓
[CORS Middleware]
   ↓
[JSON Parser Middleware]
   ↓
[Route Matching]
   ↓
[Route Handler]
   ├─ Validate input
   ├─ Extract headers
   └─ Call service
   ↓
[Service Processing]
   ├─ Business logic
   ├─ Store queries (O(1) lookup)
   └─ Return result
   ↓
[Response Formatting]
   ↓
Response
```

### Performance Characteristics

| Operation | Time Complexity | Notes |
|-----------|-----------------|-------|
| Get item | O(1) | Direct Map lookup |
| Get cart | O(1) | Direct Map lookup |
| Add to cart | O(n) | n = items in cart |
| Checkout | O(n) | n = items in cart |
| Get stats | O(m+k) | m = orders, k = discounts |
| Generate code | O(m) | m = all orders |

### Memory Usage

Assuming:
- 1000 products
- 10000 users with carts
- 50000 orders
- 10000 discount codes

Estimated memory:
```
Items: ~150 KB
Carts: ~2-3 MB
Orders: ~50-100 MB
Discounts: ~1-2 MB
─────────────────
Total: ~100-110 MB
```

---

## Monitoring & Observability

### Current Logging

```typescript
// Basic logging
console.log(`🚀 Server is running on http://localhost:${PORT}`);
console.error('Error:', err);
```

### Recommended Enhancements

```typescript
// 1. Structured logging
import winston from 'winston';

// 2. Request/Response logging
import morgan from 'morgan';

// 3. Error tracking
import Sentry from '@sentry/node';

// 4. Performance monitoring
import responseTime from 'response-time';

// 5. Health checks
app.get('/health/detailed', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    stats: adminService.getStatistics()
  });
});
```

---

## Testing Architecture

### Test Pyramid

```
       ▲ Few
      ╱│╲
     ╱ │ ╲  E2E Tests (Integration)
    ╱  │  ╲
   ╱───┼───╲
  ╱    │    ╲  Unit Tests
 ╱─────┼─────╲
╱      │      ╲ Snapshot Tests
───────────────
Many
```

### Test Files Structure

```
src/
├── store/
│   ├── Store.ts
│   └── Store.test.ts          ← Unit tests for data layer
├── services/
│   ├── CartService.ts
│   ├── CartService.test.ts    ← Unit tests for business logic
│   ├── CheckoutService.ts
│   ├── CheckoutService.test.ts
│   └── ...
└── routes/
    ├── cartRoutes.ts
    └── cartRoutes.test.ts     ← Integration tests for HTTP
```

### Testing Strategy

1. **Unit Tests**: Test individual functions and methods
2. **Integration Tests**: Test routes with services and store
3. **Error Cases**: Test error handling and validation
4. **Edge Cases**: Test boundary conditions and special cases

---

**Last Updated**: January 20, 2026  
**Version**: 1.0.0
