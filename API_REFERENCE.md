# E-Commerce Store API - Complete API Reference

## Quick Reference

### Base URL
```
http://localhost:3000
```

### Default Port
```
3000
```

### Content Type
All requests and responses use `application/json`

---

## API Endpoints Summary

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | API info | No |
| GET | `/health` | Health check | No |
| GET | `/api/items` | List all products | No |
| GET | `/api/items/:id` | Get single product | No |
| GET | `/api/cart` | Get user's cart | Yes* |
| POST | `/api/cart/items` | Add to cart | Yes* |
| PUT | `/api/cart/items/:id` | Update item quantity | Yes* |
| DELETE | `/api/cart/items/:id` | Remove from cart | Yes* |
| POST | `/api/checkout` | Process checkout | Yes* |
| POST | `/api/admin/discount/generate` | Generate discount code | No |
| GET | `/api/admin/stats` | Get store stats | No |

*Auth: `x-user-id` header required

---

## Detailed Endpoint Reference

### SECTION 1: INFORMATION ENDPOINTS

---

#### Get API Status
```http
GET /health
```

**Description:** Health check endpoint to verify API is running

**Request:**
```bash
curl http://localhost:3000/health
```

**Response:** `200 OK`
```json
{
  "status": "ok",
  "message": "E-commerce API is running"
}
```

---

#### Get API Info
```http
GET /
```

**Description:** Get API information and available endpoints

**Request:**
```bash
curl http://localhost:3000/
```

**Response:** `200 OK`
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

### SECTION 2: PRODUCT ENDPOINTS

---

#### List All Products
```http
GET /api/items
```

**Description:** Get all available products in the store

**Parameters:** None

**Request:**
```bash
curl http://localhost:3000/api/items
```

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
  },
  {
    "id": "3",
    "name": "Keyboard",
    "price": 79.99,
    "description": "Mechanical keyboard"
  },
  {
    "id": "4",
    "name": "Monitor",
    "price": 299.99,
    "description": "27-inch 4K monitor"
  },
  {
    "id": "5",
    "name": "Headphones",
    "price": 149.99,
    "description": "Noise-cancelling headphones"
  }
]
```

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/items \
  -H "Content-Type: application/json"
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/items')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

#### Get Single Product
```http
GET /api/items/:itemId
```

**Description:** Get details of a single product

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `itemId` | string | Product ID (e.g., "1", "2") |

**Request:**
```bash
curl http://localhost:3000/api/items/1
```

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

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/items/1
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/items/1')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

### SECTION 3: CART ENDPOINTS

All cart endpoints require the `x-user-id` header.

---

#### Get User's Cart
```http
GET /api/cart
```

**Description:** Retrieve the current user's shopping cart with full item details

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `x-user-id` | Yes | Unique user identifier |
| `Content-Type` | No | application/json |

**Request:**
```bash
curl -H "x-user-id: user123" http://localhost:3000/api/cart
```

**Response:** `200 OK`
```json
{
  "cart": {
    "userId": "user123",
    "items": [
      {
        "itemId": "1",
        "quantity": 2
      }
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

**Empty Cart Response:** `200 OK`
```json
{
  "cart": {
    "userId": "user123",
    "items": [],
    "createdAt": "2026-01-20T10:00:00.000Z",
    "updatedAt": "2026-01-20T10:00:00.000Z"
  },
  "items": [],
  "total": 0
}
```

**Error Response:** `400 Bad Request`
```json
{
  "error": "User ID is required in x-user-id header"
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/cart \
  -H "x-user-id: user123"
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/cart', {
  headers: {
    'x-user-id': 'user123'
  }
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

#### Add Item to Cart
```http
POST /api/cart/items
```

**Description:** Add an item to the user's cart or update quantity if it exists

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `x-user-id` | Yes | Unique user identifier |
| `Content-Type` | Yes | application/json |

**Request Body:**
```json
{
  "itemId": "1",
  "quantity": 2
}
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `itemId` | string | Yes | Product ID |
| `quantity` | number | Yes | Number of units (must be > 0) |

**Response:** `201 Created`
```json
{
  "userId": "user123",
  "items": [
    {
      "itemId": "1",
      "quantity": 2
    }
  ],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:05:00.000Z"
}
```

**Error Responses:**

Missing header:
```
Status: 400 Bad Request
```
```json
{
  "error": "User ID is required in x-user-id header"
}
```

Invalid item:
```
Status: 400 Bad Request
```
```json
{
  "error": "Item with ID invalid-id not found"
}
```

Invalid quantity:
```
Status: 400 Bad Request
```
```json
{
  "error": "Quantity must be greater than 0"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{
    "itemId": "1",
    "quantity": 2
  }'
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/cart/items', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': 'user123'
  },
  body: JSON.stringify({
    itemId: '1',
    quantity: 2
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

**Adding Multiple Items:**
```bash
# First item
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId": "1", "quantity": 2}'

# Second item
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId": "2", "quantity": 1}'

# View cart
curl -H "x-user-id: user123" http://localhost:3000/api/cart
```

---

#### Update Item Quantity
```http
PUT /api/cart/items/:itemId
```

**Description:** Update the quantity of an item already in the cart

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `itemId` | string | Product ID |

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `x-user-id` | Yes | Unique user identifier |
| `Content-Type` | Yes | application/json |

**Request Body:**
```json
{
  "quantity": 5
}
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `quantity` | number | Yes | New quantity (must be > 0) |

**Response:** `200 OK`
```json
{
  "userId": "user123",
  "items": [
    {
      "itemId": "1",
      "quantity": 5
    }
  ],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:10:00.000Z"
}
```

**Error Responses:**

Item not in cart:
```
Status: 400 Bad Request
```
```json
{
  "error": "Item 1 not found in cart"
}
```

Invalid quantity:
```
Status: 400 Bad Request
```
```json
{
  "error": "Quantity must be greater than 0"
}
```

**cURL Example:**
```bash
curl -X PUT http://localhost:3000/api/cart/items/1 \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{
    "quantity": 5
  }'
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/cart/items/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': 'user123'
  },
  body: JSON.stringify({ quantity: 5 })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

#### Remove Item from Cart
```http
DELETE /api/cart/items/:itemId
```

**Description:** Remove an item from the user's cart

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `itemId` | string | Product ID |

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `x-user-id` | Yes | Unique user identifier |

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/cart/items/1 \
  -H "x-user-id: user123"
```

**Response:** `200 OK`
```json
{
  "userId": "user123",
  "items": [],
  "createdAt": "2026-01-20T10:00:00.000Z",
  "updatedAt": "2026-01-20T10:15:00.000Z"
}
```

**Error Response:** `400 Bad Request`
```json
{
  "error": "Cart not found"
}
```

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/api/cart/items/1 \
  -H "x-user-id: user123"
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/cart/items/1', {
  method: 'DELETE',
  headers: {
    'x-user-id': 'user123'
  }
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

### SECTION 4: CHECKOUT ENDPOINTS

---

#### Process Checkout
```http
POST /api/checkout
```

**Description:** Process checkout and create an order from the user's cart

**Headers:**
| Header | Required | Description |
|--------|----------|-------------|
| `x-user-id` | Yes | Unique user identifier |
| `Content-Type` | Yes | application/json |

**Request Body (Optional):**
```json
{
  "discountCode": "DISCOUNT-ABC12345"
}
```

**Body Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `discountCode` | string | No | Discount code to apply |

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

**Response Without Discount:**
```json
{
  "orderId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "orderNumber": 1,
  "subtotal": 1999.98,
  "discountAmount": 0,
  "total": 1999.98,
  "message": "You qualify for a discount code on your next order!"
}
```

**Error Responses:**

Empty cart:
```
Status: 400 Bad Request
```
```json
{
  "error": "Cart is empty"
}
```

Invalid discount code:
```
Status: 400 Bad Request
```
```json
{
  "error": "Invalid discount code"
}
```

Discount code already used:
```
Status: 400 Bad Request
```
```json
{
  "error": "Discount code has already been used"
}
```

**cURL Example - Without Discount:**
```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{}'
```

**cURL Example - With Discount:**
```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{
    "discountCode": "DISCOUNT-ABC12345"
  }'
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/checkout', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': 'user123'
  },
  body: JSON.stringify({
    discountCode: 'DISCOUNT-ABC12345' // optional
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

**Complete Checkout Flow:**
```bash
# 1. Add item to cart
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId": "1", "quantity": 2}'

# 2. View cart
curl -H "x-user-id: user123" http://localhost:3000/api/cart

# 3. Process checkout
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{}'
```

---

### SECTION 5: ADMIN ENDPOINTS

---

#### Generate Discount Code
```http
POST /api/admin/discount/generate
```

**Description:** Generate a discount code if the nth order condition is satisfied

**Trigger Condition:** Generates only when the last order number is a multiple of `NTH_ORDER_FOR_DISCOUNT` (default: 5)

**Request:**
```bash
curl -X POST http://localhost:3000/api/admin/discount/generate \
  -H "Content-Type: application/json"
```

**Response:** `201 Created` (when condition is met)
```json
{
  "code": "DISCOUNT-ABC12345",
  "discountPercent": 10,
  "isUsed": false,
  "createdAt": "2026-01-20T10:20:00.000Z",
  "orderNumber": 5
}
```

**Error Response:** `400 Bad Request` (when condition not met)
```json
{
  "error": "Discount code cannot be generated. The nth order condition is not satisfied."
}
```

**Example Scenario (NTH_ORDER_FOR_DISCOUNT=5):**
- Order 1: ❌ Cannot generate code
- Order 2: ❌ Cannot generate code
- Order 3: ❌ Cannot generate code
- Order 4: ❌ Cannot generate code
- Order 5: ✅ Can generate code
- Order 6: ❌ Cannot generate code
- Order 10: ✅ Can generate code

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/admin/discount/generate \
  -H "Content-Type: application/json"
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/admin/discount/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
})
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

---

#### Get Store Statistics
```http
GET /api/admin/stats
```

**Description:** Retrieve aggregated store statistics

**Request:**
```bash
curl http://localhost:3000/api/admin/stats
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
    },
    {
      "code": "DISCOUNT-XYZ67890",
      "discountPercent": 10,
      "isUsed": false,
      "createdAt": "2026-01-20T10:30:00.000Z",
      "orderNumber": 10
    }
  ]
}
```

**Empty Store Response:** `200 OK`
```json
{
  "totalItemsPurchased": 0,
  "totalPurchaseAmount": 0,
  "discountCodes": []
}
```

**cURL Example:**
```bash
curl http://localhost:3000/api/admin/stats
```

**JavaScript Fetch Example:**
```javascript
fetch('http://localhost:3000/api/admin/stats')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Complete Workflow Examples

### Scenario 1: Complete Purchase

```bash
# 1. Get available products
curl http://localhost:3000/api/items

# 2. Add items to cart
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: customer1" \
  -d '{"itemId": "1", "quantity": 1}'

curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: customer1" \
  -d '{"itemId": "3", "quantity": 1}'

# 3. View cart
curl -H "x-user-id: customer1" http://localhost:3000/api/cart

# 4. Checkout
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: customer1" \
  -d '{}'

# 5. View admin stats
curl http://localhost:3000/api/admin/stats
```

### Scenario 2: Using Discount Code

```bash
# 1. First 5 customers make purchases (assuming NTH_ORDER_FOR_DISCOUNT=5)
# This generates a discount code after order #5

# Generate discount code after 5th order
curl -X POST http://localhost:3000/api/admin/discount/generate \
  -H "Content-Type: application/json"

# Response will include discount code like: DISCOUNT-ABC12345

# 2. Customer adds items and uses discount
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: customer6" \
  -d '{"itemId": "2", "quantity": 2}'

curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "x-user-id: customer6" \
  -d '{"discountCode": "DISCOUNT-ABC12345"}'

# 3. Check stats to see discount was applied
curl http://localhost:3000/api/admin/stats
```

### Scenario 3: Cart Management

```bash
# Add multiple items
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId": "1", "quantity": 1}'

curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"itemId": "2", "quantity": 3}'

# Update quantity
curl -X PUT http://localhost:3000/api/cart/items/1 \
  -H "Content-Type: application/json" \
  -H "x-user-id: user123" \
  -d '{"quantity": 5}'

# Remove item
curl -X DELETE http://localhost:3000/api/cart/items/2 \
  -H "x-user-id: user123"

# View final cart
curl -H "x-user-id: user123" http://localhost:3000/api/cart
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production, consider adding:
- Request rate limiting (e.g., using express-rate-limit)
- User-based throttling
- DDoS protection

---

## CORS Configuration

CORS is enabled for all origins. In production, restrict CORS:

```javascript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}));
```

---

## Authentication

Currently, authentication uses a simple `x-user-id` header. For production, implement:
- JWT authentication
- OAuth2
- API key validation

---

## Testing Endpoints with Postman

1. Import this collection into Postman
2. Set variable `{{baseUrl}}` to `http://localhost:3000`
3. Set variable `{{userId}}` to any user ID (e.g., "user123")

**Example Postman Variables:**
```
baseUrl = http://localhost:3000
userId = user123
```

---

## Response Headers

All responses include:
```
Content-Type: application/json
```

CORS headers (when CORS enabled):
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, x-user-id
```

---

**API Version:** 1.0.0  
**Last Updated:** January 20, 2026
