const { orderQueries, cartQueries, couponQueries } = require('../models/db.queries');
const db = require('../config/db');

const createOrder = async (req, res) => {
    try {
        const { items, shippingAddressId, billingAddressId, total, paymentMethod, couponCode } = req.body;
        const userId = req.user.id;

        console.log('Creating order with data:', { 
            userId, 
            total, 
            shippingAddressId, 
            items: items?.length || 0, 
            paymentMethod,
            couponCode 
        });

        // Validate required data
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'No items in order' });
        }

        if (!shippingAddressId) {
            return res.status(400).json({ message: 'Shipping address is required' });
        }

        // Validate shipping address exists
        try {
            const addressQuery = 'SELECT * FROM addresses WHERE id = $1 AND user_id = $2';
            const addressResult = await db.query(addressQuery, [shippingAddressId, userId]);
            
            if (!addressResult.rows || addressResult.rows.length === 0) {
                return res.status(400).json({ message: 'Invalid shipping address' });
            }
        } catch (error) {
            console.error('Error validating shipping address:', error);
            return res.status(500).json({ message: 'Error validating shipping address', error: error.message });
        }

        let subtotal = 0;
        try {
            subtotal = items.reduce((sum, item) => {
                const price = parseFloat(item.price) || 0;
                const quantity = parseInt(item.quantity) || 1;
                return sum + (price * quantity);
            }, 0);

            subtotal = isNaN(subtotal) ? 0 : Number(subtotal.toFixed(2));
        } catch (error) {
            console.error('Error calculating subtotal:', error);
            subtotal = 0;
        }

        let discountAmount = 0;
        let finalTotal = subtotal;
        let appliedCoupon = null;

        if (couponCode) {
            try {
                const couponResult = await couponQueries.getCouponByCode(couponCode);
                
                if (couponResult.rows && couponResult.rows.length > 0) {
                    const coupon = couponResult.rows[0];
                    const now = new Date();
                    const expirationDate = new Date(coupon.expires_at);
                    
                    // Check if coupon is valid
                    if (now <= expirationDate) {
                        // Calculate discount amount
                        discountAmount = subtotal * (coupon.discount_percentage / 100);
                        discountAmount = Number(discountAmount.toFixed(2));
                        
                        // Apply discount to total
                        finalTotal = subtotal - discountAmount;
                        finalTotal = Number(finalTotal.toFixed(2));
                        
                        appliedCoupon = coupon;
                        console.log(`Applied coupon ${couponCode}: ${coupon.discount_percentage}% off, saved $${discountAmount}`);
                    } else {
                        console.log(`Coupon ${couponCode} has expired`);
                    }
                } else {
                    console.log(`Coupon ${couponCode} not found`);
                }
            } catch (error) {
                console.error('Error applying coupon:', error);
            }
        }

        const shippingCost = finalTotal >= 50 ? 0 : 5.99;
        finalTotal += shippingCost;
        finalTotal = Number(finalTotal.toFixed(2));

        let orderTotal = parseFloat(total) || finalTotal;
        orderTotal = Number(orderTotal.toFixed(2));

        console.log('Order summary:');
        console.log(`- Subtotal: $${subtotal}`);
        console.log(`- Discount: $${discountAmount} (Coupon: ${couponCode || 'none'})`);
        console.log(`- Shipping: $${shippingCost}`);
        console.log(`- Total: $${orderTotal}`);

        let order;
        // Create order
        try {
            const orderResult = await db.query(`
                INSERT INTO orders (
                    user_id, 
                    status, 
                    total,
                    shipping_address_id,
                    coupon_code,
                    discount_amount
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *;
            `, [
                userId,
                'pending',
                orderTotal,
                shippingAddressId,
                appliedCoupon ? appliedCoupon.code : null,
                discountAmount
            ]);
            
            order = orderResult.rows[0];
            console.log('Order created:', order);
        } catch (error) {
            console.error('Error creating order in database:', error);
            return res.status(500).json({ 
                message: 'Error creating order in database', 
                error: error.message,
                details: { userId, shippingAddressId, orderTotal, subtotal }
            });
        }

        // Process order items
        try {
            const orderItemsPromises = items.map(async item => {
                if (!item.productVariantId) {
                    console.error('Missing productVariantId for item:', item);
                    return null;
                }

                let price = parseFloat(item.price) || 0;
                
                if (!price) {
                    try {
                        const variantQuery = 'SELECT price FROM product_variants WHERE id = $1';
                        const variantResult = await db.query(variantQuery, [item.productVariantId]);
                        
                        if (variantResult.rows && variantResult.rows.length > 0) {
                            price = parseFloat(variantResult.rows[0].price) || 0;
                        } else {
                            console.warn(`Product variant ${item.productVariantId} not found, using price 0`);
                        }
                    } catch (error) {
                        console.error('Error fetching product variant price:', error);
                    }
                }
                
                return orderQueries.createOrderItems({
                    orderId: order.id,
                    productVariantId: Number(item.productVariantId),
                    quantity: parseInt(item.quantity) || 1,
                    price: price
                });
            });
            
            const validOrderItemsPromises = orderItemsPromises.filter(promise => promise !== null);
            
            if (validOrderItemsPromises.length === 0) {
                return res.status(400).json({ message: 'No valid order items provided' });
            }

            const orderItemResults = await Promise.all(validOrderItemsPromises);
            console.log(`Created ${orderItemResults.length} order items`);

            try {
                console.log('Updating stock quantities for purchased items');
                const updateStockPromises = items.map(async item => {
                    if (!item.productVariantId) return null;
                    
                    const quantity = parseInt(item.quantity) || 1;
                    const updateStockQuery = `
                        UPDATE product_variants
                        SET stock = GREATEST(stock - $1, 0)
                        WHERE id = $2
                        RETURNING id, stock
                    `;
                    
                    return db.query(updateStockQuery, [quantity, item.productVariantId]);
                });

                const stockUpdateResults = await Promise.all(
                    updateStockPromises.filter(promise => promise !== null)
                );
                
                const updatedVariants = stockUpdateResults.map(result => 
                    result.rows && result.rows[0] ? result.rows[0] : null
                ).filter(Boolean);
                
                console.log(`Updated stock for ${updatedVariants.length} product variants:`, 
                    updatedVariants.map(v => `ID ${v.id}: ${v.stock} remaining`));
            } catch (error) {
                console.error('Error updating product stock quantities:', error);
                // Continue with order creation even if stock update fails
            }
        } catch (error) {
            console.error('Error processing order items:', error);
        }

        // Create invoice
        try {
            const actualBillingAddressId = billingAddressId || shippingAddressId;
            const invoiceResult = await orderQueries.createInvoice({
                orderId: order.id,
                amount: orderTotal,
                billingAddressId: actualBillingAddressId
            });
            console.log('Invoice created:', invoiceResult.rows[0]);
        } catch (error) {
            console.error('Error creating invoice:', error);
        }

        try {
            const cartResult = await cartQueries.getCart(userId);
            if (cartResult.rows && cartResult.rows.length > 0) {
                const cartId = cartResult.rows[0].cart_id;
                // Clear cart items
                await db.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
                console.log('Cart cleared after order placement');
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
        }

        if (order) {
            try {
                // Get the complete order with items
                const finalOrderResult = await orderQueries.getUserOrders(userId);
                const finalOrder = finalOrderResult.rows.find(o => o.id === order.id);
                
                if (finalOrder) {
                    res.status(201).json(finalOrder);
                } else {
                    res.status(201).json(order);
                }
            } catch (error) {
                console.error('Error fetching final order details:', error);
                res.status(201).json(order);
            }
        } else {
            throw new Error('Order creation failed without specific error');
        }
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ 
            message: 'Server error creating order', 
            error: error.message, 
            stack: error.stack 
        });
    }
};

const groupOrdersAndItems = (rows) => {
    const ordersMap = {};
    
    rows.forEach(row => {
        if (!ordersMap[row.id]) {
            ordersMap[row.id] = {
                ...row,
                items: [],
                shipping_address: {
                    id: row.shipping_address_id,
                    street: row.street,
                    city: row.city,
                    state: row.state,
                    country: row.country,
                    postal_code: row.postal_code
                }
            };
            
            // Clean up flat row fields
            delete ordersMap[row.id].item_id;
            delete ordersMap[row.id].product_variant_id;
            delete ordersMap[row.id].quantity;
            delete ordersMap[row.id].item_price;
            delete ordersMap[row.id].color;
            delete ordersMap[row.id].size;
            delete ordersMap[row.id].product_name;
            delete ordersMap[row.id].images;
            delete ordersMap[row.id].street;
            delete ordersMap[row.id].city;
            delete ordersMap[row.id].state;
            delete ordersMap[row.id].country;
            delete ordersMap[row.id].postal_code;
        }
        
        if (row.item_id) {
            ordersMap[row.id].items.push({
                id: row.item_id,
                quantity: row.quantity,
                price: row.item_price,
                product_variant: {
                    id: row.product_variant_id,
                    color: row.color,
                    size: row.size,
                    product: {
                        name: row.product_name,
                        images: row.images
                    }
                }
            });
        }
    });
    
    return Object.values(ordersMap);
};

const getUserOrders = async (req, res) => {
    try {
        console.log('Fetching orders for user:', req.user.id);
        const { rows } = await orderQueries.getUserOrders(req.user.id);
        const orders = groupOrdersAndItems(rows);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching user orders:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { rows } = await orderQueries.getOrderById(req.params.id, req.user.id);
        if (!rows.length) {
            return res.status(404).json({ message: 'Order not found' });
        }
        const orders = groupOrdersAndItems(rows);
        res.json(orders[0]);
    } catch (error) {
        console.error('Error fetching order by ID:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getAllOrders = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        
        const { rows } = await orderQueries.getAllOrders();
        
        const ordersMap = {};
        rows.forEach(row => {
            if (!ordersMap[row.id]) {
                ordersMap[row.id] = {
                    ...row,
                    items: [],
                    user_email: row.email,
                    user_first_name: row.first_name,
                    user_last_name: row.last_name
                };
                delete ordersMap[row.id].item_id;
                delete ordersMap[row.id].product_variant_id;
                delete ordersMap[row.id].quantity;
                delete ordersMap[row.id].item_price;
                delete ordersMap[row.id].email;
                delete ordersMap[row.id].first_name;
                delete ordersMap[row.id].last_name;
            }
            
            if (row.item_id) {
                ordersMap[row.id].items.push({
                    id: row.item_id,
                    quantity: row.quantity,
                    price: row.item_price,
                    product_variant_id: row.product_variant_id
                });
            }
        });
        
        res.json(Object.values(ordersMap));
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { rows } = await orderQueries.updateOrderStatus(req.params.id, status);
        if (!rows.length) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { rows } = await db.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        
        if (!rows.length) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (rows[0].status !== 'pending') {
            return res.status(400).json({ message: 'Only pending orders can be cancelled' });
        }

        await db.query('UPDATE orders SET status = "cancelled" WHERE id = $1', [id]);
        res.json({ message: 'Order cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getOrderInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        const { rows } = await orderQueries.getOrderById(id, req.user.id);
        if (!rows.length) {
            return res.status(404).json({ message: 'Invoice not found' });
        }
        const orders = groupOrdersAndItems(rows);
        const order = orders[0];
        
        // Simple invoice format
        res.json({
            ...order,
            invoice_id: order.id,
            invoice_amount: order.total,
            invoice_date: order.created_at,
            shipping_street: order.shipping_address.street,
            shipping_city: order.shipping_address.city,
            shipping_state: order.shipping_address.state,
            shipping_country: order.shipping_address.country,
            shipping_postal_code: order.shipping_address.postal_code,
            user_email: req.user.email,
            user_first_name: req.user.first_name,
            user_last_name: req.user.last_name
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createOrder,
    getUserOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
    getOrderInvoice
};