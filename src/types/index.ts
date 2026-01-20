/**
 * Represents a product/item in the store
 */
export interface Item {
  id: string;
  name: string;
  price: number;
  description?: string;
}

/**
 * Represents an item in the shopping cart
 */
export interface CartItem {
  itemId: string;
  quantity: number;
}

/**
 * Represents a user's shopping cart
 */
export interface Cart {
  userId: string;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Represents a discount code
 */
export interface DiscountCode {
  code: string;
  discountPercent: number;
  isUsed: boolean;
  createdAt: Date;
  usedAt?: Date;
  orderNumber: number; // The order number that generated this code
}

/**
 * Represents a completed order
 */
export interface Order {
  id: string;
  userId: string;
  items: Array<{
    itemId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  discountAmount: number;
  total: number;
  discountCode?: string;
  orderNumber: number; // Sequential order number
  createdAt: Date;
}

/**
 * Request body for adding items to cart
 */
export interface AddToCartRequest {
  itemId: string;
  quantity: number;
}

/**
 * Request body for checkout
 */
export interface CheckoutRequest {
  discountCode?: string;
}

/**
 * Response for checkout
 */
export interface CheckoutResponse {
  orderId: string;
  orderNumber: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  discountCode?: string;
  message?: string;
}

/**
 * Admin statistics response
 */
export interface AdminStatsResponse {
  totalItemsPurchased: number;
  totalPurchaseAmount: number;
  discountCodes: Array<{
    code: string;
    discountPercent: number;
    isUsed: boolean;
    createdAt: Date;
    usedAt?: Date;
    orderNumber: number;
  }>;
  totalDiscountAmount: number;
}
