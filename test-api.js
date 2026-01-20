/**
 * Simple API test script to demonstrate functionality
 * Run this after starting the server: node test-api.js
 */

const API_BASE = 'http://localhost:3000/api';
const USER_ID = 'test-user-123';

async function testAPI() {
  console.log('🧪 Testing E-commerce Store API\n');

  try {
    // 1. Get all items
    console.log('1. Fetching all items...');
    const itemsRes = await fetch(`${API_BASE}/items`);
    const items = await itemsRes.json();
    console.log(`   Found ${items.length} items\n`);

    if (items.length === 0) {
      console.log('   ⚠️  No items found. Test cannot continue.');
      return;
    }

    // 2. Add items to cart
    console.log('2. Adding items to cart...');
    await fetch(`${API_BASE}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': USER_ID,
      },
      body: JSON.stringify({ itemId: items[0].id, quantity: 2 }),
    });
    console.log(`   Added ${items[0].name} (x2) to cart`);

    if (items.length > 1) {
      await fetch(`${API_BASE}/cart/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': USER_ID,
        },
        body: JSON.stringify({ itemId: items[1].id, quantity: 1 }),
      });
      console.log(`   Added ${items[1].name} (x1) to cart\n`);
    }

    // 3. View cart
    console.log('3. Viewing cart...');
    const cartRes = await fetch(`${API_BASE}/cart`, {
      headers: { 'x-user-id': USER_ID },
    });
    const cart = await cartRes.json();
    console.log(`   Cart total: $${cart.total.toFixed(2)}\n`);

    // 4. Checkout without discount
    console.log('4. Checking out without discount code...');
    const checkoutRes1 = await fetch(`${API_BASE}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': USER_ID,
      },
      body: JSON.stringify({}),
    });
    const order1 = await checkoutRes1.json();
    console.log(`   Order #${order1.orderNumber} placed. Total: $${order1.total.toFixed(2)}\n`);

    // 5. Place multiple orders to trigger discount code generation
    console.log('5. Placing additional orders to trigger discount code...');
    for (let i = 2; i <= 5; i++) {
      // Add item to cart
      await fetch(`${API_BASE}/cart/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': `${USER_ID}-${i}`,
        },
        body: JSON.stringify({ itemId: items[0].id, quantity: 1 }),
      });

      // Checkout
      const checkoutRes = await fetch(`${API_BASE}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': `${USER_ID}-${i}`,
        },
        body: JSON.stringify({}),
      });
      const order = await checkoutRes.json();
      console.log(`   Order #${order.orderNumber} placed`);
    }
    console.log('');

    // 6. Generate discount code (admin)
    console.log('6. Generating discount code (admin)...');
    const discountRes = await fetch(`${API_BASE}/admin/discount/generate`, {
      method: 'POST',
    });
    if (discountRes.ok) {
      const discountCode = await discountRes.json();
      console.log(`   Discount code generated: ${discountCode.code}\n`);

      // 7. Checkout with discount code
      console.log('7. Checking out with discount code...');
      // Add item to cart
      await fetch(`${API_BASE}/cart/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': `${USER_ID}-discount`,
        },
        body: JSON.stringify({ itemId: items[0].id, quantity: 1 }),
      });

      const checkoutRes2 = await fetch(`${API_BASE}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': `${USER_ID}-discount`,
        },
        body: JSON.stringify({ discountCode: discountCode.code }),
      });
      const order2 = await checkoutRes2.json();
      console.log(`   Order #${order2.orderNumber} placed with discount`);
      console.log(`   Subtotal: $${order2.subtotal.toFixed(2)}`);
      console.log(`   Discount: $${order2.discountAmount.toFixed(2)}`);
      console.log(`   Total: $${order2.total.toFixed(2)}\n`);
    } else {
      const error = await discountRes.json();
      console.log(`   ${error.error}\n`);
    }

    // 8. View statistics (admin)
    console.log('8. Viewing store statistics (admin)...');
    const statsRes = await fetch(`${API_BASE}/admin/stats`);
    const stats = await statsRes.json();
    console.log(`   Total items purchased: ${stats.totalItemsPurchased}`);
    console.log(`   Total purchase amount: $${stats.totalPurchaseAmount.toFixed(2)}`);
    console.log(`   Total discount amount: $${stats.totalDiscountAmount.toFixed(2)}`);
    console.log(`   Discount codes: ${stats.discountCodes.length}`);

    console.log('\n✅ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('   Make sure the server is running on http://localhost:3000');
  }
}

testAPI();
