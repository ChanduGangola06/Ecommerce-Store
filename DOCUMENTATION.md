# E-Commerce Store API - Complete Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Getting Started](#getting-started)
4. [API Endpoints](#api-endpoints)
5. [Data Models](#data-models)
6. [Services](#services)
7. [Store Management](#store-management)
8. [Configuration](#configuration)
9. [Testing](#testing)
10. [Development Guide](#development-guide)
11. [Error Handling](#error-handling)

---

## Project Overview

The **E-Commerce Store API** is a RESTful web service built with Node.js, TypeScript, and Express.js that provides a complete e-commerce solution. It features:

- **Product Catalog Management**: Browse and retrieve products
- **Shopping Cart**: Add, update, and remove items from cart
- **Checkout Processing**: Complete orders with optional discount code validation
- **Discount Code System**: Automatic generation of discount codes based on order frequency
- **Admin Analytics**: View store statistics and manage discount codes
- **In-Memory Storage**: No external database required for initial setup

### Key Features

✅ Type-safe development with TypeScript  
✅ RESTful API design  
✅ Comprehensive error handling  
✅ User-based cart management (via x-user-id header)  
✅ Discount code generation on nth order (configurable)  
✅ Complete test coverage with Jest  
✅ CORS enabled for cross-origin requests  

### Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js v16+ |
| Language | TypeScript 5.3+ |
| Framework | Express.js 4.18+ |
| Testing | Jest 29.7+ |
| HTTP Client Testing | Supertest |
| Build Tool | TypeScript Compiler (tsc) |

---

## Architecture

### Project Structure

```
src/
├── index.ts                 # Application entry point
├── types/
│   └── index.ts            # TypeScript interfaces and types
├── store/
│   ├── Store.ts            # In-memory data persistence
│   └── Store.test.ts       # Store unit tests
├── services/
│   ├── CartService.ts      # Shopping cart logic
│   ├── CartService.test.ts
│   ├── CheckoutService.ts  # Order processing logic
│   ├── CheckoutService.test.ts
│   ├── DiscountService.ts  # Discount code management
│   ├── DiscountService.test.ts
│   └── AdminService.ts     # Admin operations
├── routes/
│   ├── itemRoutes.ts       # Product endpoints
│   ├── cartRoutes.ts       # Cart endpoints
│   ├── checkoutRoutes.ts   # Checkout endpoints
│   └── adminRoutes.ts      # Admin endpoints
└── public/
    └── index.html          # Static HTML (optional)
```

### Architectural Layers

```
┌─────────────────────────────────┐
│      Express Routes Layer       │
│   (HTTP Request Handlers)       │
└────────────────┬────────────────┘
                 │
┌─────────────────▼────────────────┐
│      Service Layer              │
│  (Business Logic)               │
│  - CartService                  │
│  - CheckoutService             │
│  - DiscountService             │
│  - AdminService                │
└────────────────┬────────────────┘
                 │
┌─────────────────▼────────────────┐
│      Store (Data Layer)         │
│   (In-Memory Persistence)       │
│  - Items (Products)             │
│  - Carts                        │
│  - Orders                       │
│  - Discount Codes               │
└─────────────────────────────────┘
```

### Data Flow

**Adding Item to Cart:**
```
POST /api/cart/items
  ↓
CartRoutes (HTTP)
  ↓
CartService.addToCart()
  ↓
Store.getItem() + Store.updateCart()
  ↓
Return updated Cart
```

**Checkout Process:**
```
POST /api/checkout
  ↓
CheckoutRoutes (HTTP)
  ↓
CheckoutService.checkout()
  ↓
Validate cart → Calculate total → Apply discount → Create order
  ↓
Store.createOrder() + Store.clearCart()
  ↓
Return CheckoutResponse with order details
```

---

## Getting Started

### Prerequisites

- **Node.js**: v16 or higher
- **npm** or **yarn**: For package management
- **Git**: For version control (optional)

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-store
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Create Environment File** (Optional)
   ```bash
   # Create a .env file in the root directory
   echo "PORT=3000" > .env
   echo "NTH_ORDER_FOR_DISCOUNT=5" >> .env
   ```

4. **Build the Project**
   ```bash
   npm run build
   ```
   This generates the `dist/` directory with compiled JavaScript.

5. **Start the Server**

   **Development Mode** (with hot reload):
   ```bash
   npm run dev
   ```
   Server runs at `http://localhost:3000`

   **Production Mode**:
   ```bash
   npm start
   ```

6. **Verify Installation**
   ```bash
   curl http://localhost:3000/health
   ```
   Expected response:
   ```json
   {
     "status": "ok",
     "message": "E-commerce API is running"
   }
   ```

### Quick Test

```bash
# 1. Get all items
curl http://localhost:3000/api/items

# 2. Add item to cart (replace USER_ID with any string)
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId":"1","quantity":2}'

# 3. View cart
curl -H "x-user-id: user123" http://localhost:3000/api/cart

# 4. Checkout
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{}'
```

---

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Health & Info Endpoints

#### Get API Health Status
```
GET /health
```
**Response:**
```json
{
  "status": "ok",
  "message": "E-commerce API is running"
}
```

#### Get API Info
```
GET /
```
**Response:**
```json
{
  "message": "E-commerce Store API",
  "version": "1.0.0",
  "endpoints": {
    "items": "/api/items",
    "cart": "/api/cart",
    "checkout": "/api/checkout",
    "admin": "/api/admin"
  }
}
```

---

### Product Endpoints

#### List All Products
```
GET /api/items
```
**Headers:** None required

**Response:** `200 OK`
```json
[
  {
    "id": "1",
    "name": "Laptop",
    "price": 999.99,
    "description": "High-performance laptop"
  },
  {
    "id": "2",
    "name": "Mouse",
    "price": 29.99,
    "description": "Wireless mouse"
  }
]
```

#### Get Single Product
```
GET /api/items/:itemId
```
**Parameters:**
- `itemId` (path): Product ID (e.g., "1")

**Response:** `200 OK`
```json
{
  "id": "1",
  "name": "Laptop",
  "price": 999.99,
  "description": "High-performance laptop"
}
```

**Error Response:** `404 Not Found`
```json
{
  "error": "Item not found"
}
```

---

### Cart Endpoints

All cart endpoints require the `x-user-id` header to identify the user.

#### Get User's Cart
```
GET /api/cart
```
**Headers:**
- `x-user-id` (required): Unique user identifier

**Response:** `200 OK`
```json
{
  "cart": {
    "userId": "user123",
    "items": [
      { "itemId": "1", "quantity": 2 }
    ],
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:05:00.000Z"
  },
  "items": [
    {
      "item": {
        "id": "1",
        "name": "Laptop",
        "price": 999.99,
        "description": "High-performance laptop"
      },
      "quantity": 2,
      "subtotal": 1999.98
    }
  ],
  "total": 1999.98
}
```

#### Add Item to Cart
```
POST /api/cart/items
```
**Headers:**
- `x-user-id` (required): Unique user identifier
- `Content-Type: application/json`

**Request Body:**
```json
{
  "itemId": "1",
  "quantity": 2
}
```

**Response:** `201 Created`
```json
{
  "userId": "user123",
  "items": [
    { "itemId": "1", "quantity": 2 }
  ],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:05:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Missing x-user-id header or invalid request body
- `400 Bad Request`: Item not found or quantity <= 0

#### Update Item Quantity
```
PUT /api/cart/items/:itemId
```
**Headers:**
- `x-user-id` (required): Unique user identifier
- `Content-Type: application/json`

**Parameters:**
- `itemId` (path): Product ID to update

**Request Body:**
```json
{
  "quantity": 5
}
```

**Response:** `200 OK`
```json
{
  "userId": "user123",
  "items": [
    { "itemId": "1", "quantity": 5 }
  ],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:10:00.000Z"
}
```

#### Remove Item from Cart
```
DELETE /api/cart/items/:itemId
```
**Headers:**
- `x-user-id` (required): Unique user identifier

**Parameters:**
- `itemId` (path): Product ID to remove

**Response:** `200 OK`
```json
{
  "userId": "user123",
  "items": [],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:15:00.000Z"
}
```

---

### Checkout Endpoints

#### Process Checkout
```
POST /api/checkout
```
**Headers:**
- `x-user-id` (required): Unique user identifier
- `Content-Type: application/json`

**Request Body (Optional):**
```json
{
  "discountCode": "DISCOUNT-ABC12345"
}
```

**Response:** `201 Created`
```json
{
  "orderId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "orderNumber": 1,
  "subtotal": 1999.98,
  "discountAmount": 199.998,
  "total": 1799.982,
  "discountCode": "DISCOUNT-ABC12345",
  "message": "Discount of 10% applied successfully. You qualify for a discount code on your next order!"
}
```

**Error Responses:**
- `400 Bad Request`: Cart is empty
- `400 Bad Request`: Invalid discount code
- `400 Bad Request`: Discount code already used
- `400 Bad Request`: Item in cart not found

---

### Admin Endpoints

#### Generate Discount Code
```
POST /api/admin/discount/generate
```
**Headers:**
- `Content-Type: application/json`

**Request Body:** Empty or `{}`

**Response:** `201 Created`
```json
{
  "code": "DISCOUNT-ABC12345",
  "discountPercent": 10,
  "isUsed": false,
  "createdAt": "2026-01-20T10:20:00.000Z",
  "orderNumber": 5
}
```

**Error Response:** `400 Bad Request`
```json
{
  "error": "Discount code cannot be generated. The nth order condition is not satisfied."
}
```

**Note:** A discount code can only be generated if the last order number is a multiple of `NTH_ORDER_FOR_DISCOUNT` (default: 5). For example, if configured with 5, codes can be generated after orders 5, 10, 15, etc.

#### Get Store Statistics
```
GET /api/admin/stats
```
**Response:** `200 OK`
```json
{
  "totalItemsPurchased": 15,
  "totalPurchaseAmount": 5499.85,
  "discountCodes": [
    {
      "code": "DISCOUNT-ABC12345",
      "discountPercent": 10,
      "isUsed": true,
      "createdAt": "2026-01-20T10:20:00.000Z",
      "usedAt": "2026-01-20T10:25:00.000Z",
      "orderNumber": 5
    }
  ]
}
```

---

## Data Models

### Item
Represents a product in the store.

```typescript
interface Item {
  id: string;              // Unique product identifier
  name: string;            // Product name
  price: number;           // Price in dollars
  description?: string;    // Optional product description
}
```

**Example:**
```json
{
  "id": "1",
  "name": "Laptop",
  "price": 999.99,
  "description": "High-performance laptop"
}
```

---

### CartItem
Represents an item in a shopping cart.

```typescript
interface CartItem {
  itemId: string;    // Reference to Item.id
  quantity: number;  // Number of units
}
```

**Example:**
```json
{
  "itemId": "1",
  "quantity": 2
}
```

---

### Cart
Represents a user's shopping cart.

```typescript
interface Cart {
  userId: string;      // Unique user identifier
  items: CartItem[];   // Array of items in cart
  createdAt: Date;     // Cart creation timestamp
  updatedAt: Date;     // Last update timestamp
}
```

**Example:**
```json
{
  "userId": "user123",
  "items": [
    { "itemId": "1", "quantity": 2 },
    { "itemId": "2", "quantity": 1 }
  ],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:05:00.000Z"
}
```

---

### DiscountCode
Represents a discount code in the system.

```typescript
interface DiscountCode {
  code: string;              // Unique discount code
  discountPercent: number;   // Discount percentage (e.g., 10 for 10%)
  isUsed: boolean;           // Whether code has been redeemed
  createdAt: Date;           // Code generation timestamp
  usedAt?: Date;             // Redemption timestamp (if used)
  orderNumber: number;       // The order that generated this code
}
```

**Example:**
```json
{
  "code": "DISCOUNT-ABC12345",
  "discountPercent": 10,
  "isUsed": false,
  "createdAt": "2026-01-20T10:20:00.000Z",
  "orderNumber": 5
}
```

---

### Order
Represents a completed purchase.

```typescript
interface Order {
  id: string;                    // Unique order identifier (UUID)
  userId: string;                // User who placed the order
  items: Array<{                 // Items purchased
    itemId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;              // Total before discount
  discountAmount: number;        // Amount discounted
  total: number;                 // Final amount (subtotal - discount)
  discountCode?: string;         // Applied discount code (if any)
  orderNumber: number;           // Sequential order number
  createdAt: Date;               // Order timestamp
}
```

**Example:**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "userId": "user123",
  "items": [
    {
      "itemId": "1",
      "name": "Laptop",
      "price": 999.99,
      "quantity": 2
    }
  ],
  "subtotal": 1999.98,
  "discountAmount": 199.998,
  "total": 1799.982,
  "discountCode": "DISCOUNT-ABC12345",
  "orderNumber": 5,
  "createdAt": "2026-01-20T10:25:00.000Z"
}
```

---

## Services

### CartService
Handles shopping cart operations.

**Location:** [src/services/CartService.ts](src/services/CartService.ts)

#### Methods

**addToCart(userId: string, request: AddToCartRequest): Cart**
- Adds an item to the user's cart
- If item already exists, updates the quantity
- Validates that item exists and quantity > 0

**getCart(userId: string): CartDetails**
- Retrieves user's cart with full item details
- Returns items with current prices and subtotals
- Calculates cart total

**removeFromCart(userId: string, itemId: string): Cart**
- Removes a specific item from the cart
- Throws error if item not found in cart

**updateCartItem(userId: string, itemId: string, quantity: number): Cart**
- Updates quantity of a specific item in cart
- Validates quantity > 0
- Throws error if item not in cart

---

### CheckoutService
Handles order processing and checkout.

**Location:** [src/services/CheckoutService.ts](src/services/CheckoutService.ts)

#### Methods

**checkout(userId: string, request: CheckoutRequest): CheckoutResponse**

Processes the checkout for a user:

1. **Validation**: Verifies cart is not empty
2. **Calculation**: Computes subtotal from all cart items
3. **Discount**: Validates and applies discount code if provided
   - Checks code exists
   - Verifies code not already used
   - Marks code as used
4. **Order Creation**: Creates order record with:
   - Order ID (UUID)
   - Sequential order number
   - All items with prices
   - Discount details
5. **Cleanup**: Clears cart after successful checkout
6. **Qualification**: Checks if order qualifies for discount code generation

---

### DiscountService
Manages discount code generation and retrieval.

**Location:** [src/services/DiscountService.ts](src/services/DiscountService.ts)

#### Methods

**generateDiscountCode(): DiscountCode | null**
- Generates a discount code based on order frequency
- Only generates if the last order number is a multiple of `nthOrderForDiscount`
- Default: Every 5th order generates a code
- Returns null if condition not met
- Prevents duplicate codes for same order

**getAllDiscountCodes(): DiscountCode[]**
- Returns all discount codes in the system
- Includes both used and unused codes

**getNextAvailableDiscountCode(): DiscountCode | undefined**
- Returns the first unused discount code
- Used to retrieve available codes for customers

---

### AdminService
Provides administrative and analytics functions.

**Location:** [src/services/AdminService.ts](src/services/AdminService.ts)

#### Methods

**getStatistics(): AdminStatsResponse**
- Returns aggregated store statistics
- Total items purchased across all orders
- Total purchase amount (sum of all order totals)
- List of all discount codes with usage status

---

## Store Management

### Store Class
The in-memory data persistence layer for the application.

**Location:** [src/store/Store.ts](src/store/Store.ts)

### Data Collections

```typescript
// Product catalog
private items: Map<string, Item>

// User shopping carts (userId -> Cart)
private carts: Map<string, Cart>

// Completed orders (orderId -> Order)
private orders: Map<string, Order>

// Discount codes (code -> DiscountCode)
private discountCodes: Map<string, DiscountCode>

// Sequential order counter
private orderCounter: number
```

### Key Methods

#### Item Management
- `getItems(): Item[]` - Get all products
- `getItem(itemId: string): Item | undefined` - Get product by ID

#### Cart Operations
- `getOrCreateCart(userId: string): Cart` - Get or initialize cart
- `getCart(userId: string): Cart | undefined` - Get existing cart
- `updateCart(userId: string, items: CartItem[]): Cart` - Update cart items
- `clearCart(userId: string): void` - Empty user's cart

#### Order Processing
- `createOrder(order: Order): void` - Save order
- `getAllOrders(): Order[]` - Get all orders
- `getNextOrderNumber(): number` - Get sequential order number

#### Discount Code Management
- `addDiscountCode(code: DiscountCode): void` - Add code
- `getDiscountCode(code: string): DiscountCode | undefined` - Get by code
- `markDiscountCodeAsUsed(code: string): void` - Mark as redeemed
- `getAllDiscountCodes(): DiscountCode[]` - Get all codes
- `getNextAvailableDiscountCode(): DiscountCode | undefined` - Get unused code

#### Discount Generation Logic
- `shouldGenerateDiscountCode(orderNumber: number): boolean` - Check if order qualifies
- `nthOrderForDiscount` - Configuration (default: 5)

### Default Items

The store initializes with 5 default products:

| ID | Name | Price | Description |
|----|------|-------|-------------|
| 1 | Laptop | $999.99 | High-performance laptop |
| 2 | Mouse | $29.99 | Wireless mouse |
| 3 | Keyboard | $79.99 | Mechanical keyboard |
| 4 | Monitor | $299.99 | 27-inch 4K monitor |
| 5 | Headphones | $149.99 | Noise-cancelling headphones |

---

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Server Configuration
PORT=3000

# Discount Code Generation
# Frequency of discount code generation (every nth order)
NTH_ORDER_FOR_DISCOUNT=5
```

### Build Configuration

**TypeScript Configuration** (`tsconfig.json`):
- Target: ES2020
- Module: CommonJS
- Strict mode enabled
- Output directory: `dist/`

**Jest Configuration** (`jest.config.js`):
- Preset: ts-jest
- Test environment: Node.js
- Pattern: `**/*.test.ts`

---

## Testing

### Test Structure

```
src/
├── store/Store.test.ts
├── services/
│   ├── CartService.test.ts
│   ├── CheckoutService.test.ts
│   └── DiscountService.test.ts
├── routes/
│   └── cartRoutes.test.ts
```

### Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Test Framework

- **Framework**: Jest 29.7+
- **TypeScript Support**: ts-jest
- **HTTP Testing**: Supertest (for route testing)
- **Coverage**: Generated in `coverage/` directory

### Test Examples

**CartService Tests:**
- Adding items to cart
- Updating quantities
- Removing items
- Error handling (invalid items, quantities)

**CheckoutService Tests:**
- Successful checkout
- Discount code application
- Empty cart validation
- Order creation

**Store Tests:**
- Item retrieval
- Cart management
- Order tracking
- Discount code lifecycle

---

## Development Guide

### Project Setup for Development

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# In another terminal, run tests in watch mode
npm run test:watch
```

### Building for Production

```bash
# Compile TypeScript to JavaScript
npm run build

# Start production server
npm start
```

### Code Organization

**Principles:**
- Separation of concerns (routes → services → store)
- Type safety with TypeScript
- Error handling at service level
- Validation in routes
- Business logic in services

**File Naming:**
- Services: `*Service.ts`
- Routes: `*Routes.ts`
- Tests: `*.test.ts`
- Types: Named exports in `types/index.ts`

### Adding a New Feature

**Example: Add gift card functionality**

1. **Define Types** (`src/types/index.ts`):
   ```typescript
   export interface GiftCard {
     id: string;
     balance: number;
     isActive: boolean;
   }
   ```

2. **Add Store Methods** (`src/store/Store.ts`):
   ```typescript
   private giftCards: Map<string, GiftCard> = new Map();
   
   createGiftCard(balance: number): GiftCard { ... }
   ```

3. **Create Service** (`src/services/GiftCardService.ts`):
   ```typescript
   export class GiftCardService {
     constructor(private store: Store) {}
     
     redeemGiftCard(cardId: string, amount: number) { ... }
   }
   ```

4. **Create Routes** (`src/routes/giftCardRoutes.ts`):
   ```typescript
   export function createGiftCardRouter(service: GiftCardService): Router { ... }
   ```

5. **Add Tests** (`src/services/GiftCardService.test.ts`):
   ```typescript
   describe('GiftCardService', () => { ... })
   ```

6. **Register in Main App** (`src/index.ts`):
   ```typescript
   const giftCardService = new GiftCardService(store);
   app.use('/api/gift-cards', createGiftCardRouter(giftCardService));
   ```

### Common Development Tasks

**Running a specific test file:**
```bash
npm test -- CartService.test.ts
```

**Debugging:**
```bash
# VS Code: Add breakpoints and press F5 to debug
# Or use Node inspector:
node --inspect dist/index.js
```

**Checking TypeScript errors:**
```bash
npx tsc --noEmit
```

**Formatting code** (if Prettier is added):
```bash
npx prettier --write src/
```

---

## Error Handling

### Error Response Format

All errors are returned as JSON:

```json
{
  "error": "Error message describing what went wrong"
}
```

### HTTP Status Codes

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | OK | Successfully retrieved cart |
| 201 | Created | Order created successfully |
| 400 | Bad Request | Invalid request data, validation failed |
| 404 | Not Found | Product/cart not found |
| 500 | Server Error | Unexpected server error |

### Common Error Scenarios

#### Missing Required Headers
```
GET /api/cart
```
**Response:** `400 Bad Request`
```json
{
  "error": "User ID is required in x-user-id header"
}
```

#### Invalid Item ID
```
POST /api/cart/items
Content-Type: application/json
x-user-id: user123

{"itemId": "invalid-id", "quantity": 1}
```
**Response:** `400 Bad Request`
```json
{
  "error": "Item with ID invalid-id not found"
}
```

#### Invalid Quantity
```json
{"itemId": "1", "quantity": -5}
```
**Response:** `400 Bad Request`
```json
{
  "error": "Quantity must be greater than 0"
}
```

#### Used Discount Code
```json
{"discountCode": "DISCOUNT-ABC12345"}
```
**Response:** `400 Bad Request`
```json
{
  "error": "Discount code has already been used"
}
```

#### Empty Cart Checkout
```
POST /api/checkout
x-user-id: user123
```
**Response:** `400 Bad Request`
```json
{
  "error": "Cart is empty"
}
```

### Error Handling in Services

Services throw errors that are caught by route handlers:

```typescript
// In service
if (!item) {
  throw new Error(`Item with ID ${itemId} not found`);
}

// In route
router.post('/items', (req: Request, res: Response) => {
  try {
    const result = cartService.addToCart(userId, request);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});
```

### Validation Strategy

1. **Route Level**: Check required headers, validate request format
2. **Service Level**: Business logic validation, error throwing
3. **Route Handler**: Catch errors, return appropriate HTTP status

---

## Performance Considerations

### In-Memory Storage
- All data is stored in memory using JavaScript `Map` objects
- Fast O(1) lookups by ID/key
- Suitable for small to medium datasets
- **Note**: Data is lost on server restart

### Optimization Tips
- Consider adding database later for persistence
- Implement pagination for large product catalogs
- Cache discount code lookup results
- Add request logging/monitoring for production

---

## Troubleshooting

### Server Won't Start
```bash
# Check if port is already in use
lsof -i :3000

# Change PORT in .env or command line
PORT=3001 npm run dev
```

### Tests Failing
```bash
# Clear Jest cache
npm test -- --clearCache

# Run tests with verbose output
npm test -- --verbose
```

### TypeScript Errors
```bash
# Check for type errors
npx tsc --noEmit

# Rebuild project
npm run build
```

---

## Future Enhancements

- [ ] Database integration (PostgreSQL, MongoDB)
- [ ] User authentication (JWT)
- [ ] Email notifications
- [ ] Product filtering and search
- [ ] Inventory management
- [ ] Payment gateway integration
- [ ] Order history
- [ ] Product reviews/ratings
- [ ] Wishlist functionality
- [ ] Advanced analytics

---

## Support & Contribution

For issues or contributions, please:
1. Check existing documentation
2. Review test files for usage examples
3. Follow existing code patterns
4. Add tests for new features

---

## License

ISC License - See LICENSE file for details

---

**Last Updated:** January 20, 2026  
**Version:** 1.0.0
