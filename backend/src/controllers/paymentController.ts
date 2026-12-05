import { Request, Response } from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { env } from '../config/env';
import { generateOrderId } from '../utils/orderId';
import { generatePayHereHash, formatPayHereAmount } from '../utils/payhere';
import type { CheckoutRequestBody, OrderItem, PayHereCheckoutPayload } from '../types/order';

function md5Upper(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex').toUpperCase();
}

function safeCompareMd5(left: string, right: string): boolean {
  if (!/^[A-F0-9]{32}$/i.test(left) || !/^[A-F0-9]{32}$/i.test(right)) return false;
  return crypto.timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'));
}

function withOrderId(baseUrl: string, orderId: string): string {
  const url = new URL(baseUrl);
  url.searchParams.set('order_id', orderId);
  return url.toString();
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function checkout(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as CheckoutRequestBody;

    if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 50) {
      res.status(400).json({ message: 'Cart must contain between 1 and 50 items' });
      return;
    }

    const billing = body.billingDetails;
    const delivery = body.deliveryDetails;
    const requiredBilling = billing && [
      billing.firstName, billing.lastName, billing.email, billing.phone,
      billing.address, billing.city, billing.country,
    ];
    if (!requiredBilling || !requiredBilling.every(isNonEmptyString) ||
        !isNonEmptyString(delivery?.shippingAddress) ||
        !isNonEmptyString(delivery?.shippingCity) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billing.email.trim())) {
      res.status(400).json({ message: 'Valid billing and delivery details are required' });
      return;
    }

    const requestedByProduct = new Map<string, number>();
    for (const item of body.items) {
      if (!item || !mongoose.isValidObjectId(item.productId) ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 ||
          !isNonEmptyString(item.size)) {
        res.status(400).json({ message: 'One or more cart items are invalid' });
        return;
      }
      requestedByProduct.set(
        item.productId,
        (requestedByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const products = await Product.find({
      _id: { $in: [...requestedByProduct.keys()] },
    });
    const productsById = new Map(products.map((product) => [product._id.toString(), product]));

    if (productsById.size !== requestedByProduct.size) {
      res.status(400).json({ message: 'One or more products are no longer available' });
      return;
    }

    const normalizedItems: OrderItem[] = [];
    for (const item of body.items) {
      const product = productsById.get(item.productId);
      if (!product || !product.sizes.includes(item.size)) {
        res.status(400).json({ message: 'A selected product size is unavailable' });
        return;
      }
      normalizedItems.push({
        productId: product._id.toString(),
        title: product.title,
        price: product.price,
        quantity: item.quantity,
        size: item.size,
      });
    }

    for (const [productId, quantity] of requestedByProduct) {
      const product = productsById.get(productId);
      if (!product || product.stock < quantity) {
        res.status(409).json({ message: 'One or more items have insufficient stock' });
        return;
      }
    }

    const totalAmount = normalizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      res.status(400).json({ message: 'Invalid order total' });
      return;
    }

    const orderId = generateOrderId();
    const amountFormatted = formatPayHereAmount(totalAmount);
    const hash = generatePayHereHash(orderId, totalAmount);

    const order = await Order.create({
      orderId,
      items: normalizedItems,
      totalAmount,
      paymentStatus: 'Pending',
      inventoryStatus: 'Pending',
      billingDetails: {
        firstName: billing.firstName.trim(),
        lastName: billing.lastName.trim(),
        email: billing.email.trim().toLowerCase(),
        phone: billing.phone.trim(),
        address: billing.address.trim(),
        city: billing.city.trim(),
        country: billing.country.trim(),
      },
      deliveryDetails: {
        shippingAddress: delivery.shippingAddress.trim(),
        shippingCity: delivery.shippingCity.trim(),
      },
    });

    const itemsDescription = normalizedItems
      .map((item) => `${item.title} (${item.size}) x${item.quantity}`)
      .join(', ');

    const payload: PayHereCheckoutPayload = {
      merchant_id: env.payhere.merchantId,
      return_url: withOrderId(env.payhere.returnUrl, orderId),
      cancel_url: withOrderId(env.payhere.cancelUrl, orderId),
      notify_url: env.payhere.notifyUrl,
      order_id: orderId,
      items: itemsDescription,
      currency: env.payhere.currency,
      amount: amountFormatted,
      first_name: billing.firstName.trim(),
      last_name: billing.lastName.trim(),
      email: billing.email.trim().toLowerCase(),
      phone: billing.phone.trim(),
      address: billing.address.trim(),
      city: billing.city.trim(),
      country: billing.country.trim(),
      delivery_address: delivery.shippingAddress.trim(),
      delivery_city: delivery.shippingCity.trim(),
      hash,
    };

    res.status(201).json({
      order: order.toObject(),
      payhere: payload,
      checkoutUrl: env.payhere.checkoutUrl,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: 'Checkout failed' });
  }
}

/** PayHere server-to-server payment notification. Return URLs are not payment proof. */
export async function paymentNotify(req: Request, res: Response): Promise<void> {
  try {
    const payload = req.body as Record<string, unknown>;
    const merchantId = String(payload['merchant_id'] ?? '');
    const orderId = String(payload['order_id'] ?? '');
    const amount = String(payload['payhere_amount'] ?? '');
    const currency = String(payload['payhere_currency'] ?? '');
    const statusCode = String(payload['status_code'] ?? '');
    const receivedSignature = String(payload['md5sig'] ?? '');

    if (!merchantId || !orderId || !amount || !currency || !statusCode || !receivedSignature) {
      res.status(400).send('Missing payment notification fields');
      return;
    }

    if (merchantId !== env.payhere.merchantId) {
      res.status(400).send('Invalid merchant');
      return;
    }

    const expectedSignature = md5Upper(
      merchantId + orderId + amount + currency + statusCode +
      md5Upper(env.payhere.merchantSecret)
    );
    if (!safeCompareMd5(expectedSignature, receivedSignature)) {
      res.status(400).send('Invalid signature');
      return;
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      res.status(404).send('Order not found');
      return;
    }

    if (amount !== formatPayHereAmount(order.totalAmount) || currency !== env.payhere.currency) {
      res.status(400).send('Payment amount or currency mismatch');
      return;
    }

    if (order.paymentStatus === 'Paid') {
      res.status(200).send('OK');
      return;
    }

    // PayHere status 0 means the payment is still pending. Do not turn a
    // pending order into a failed order; a later status 2 notification may
    // still confirm the same payment.
    if (statusCode === '0') {
      res.status(200).send('OK');
      return;
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const currentOrder = await Order.findOne({ orderId }).session(session);
        if (!currentOrder || currentOrder.paymentStatus === 'Paid') return;

        if (statusCode !== '2') {
          currentOrder.paymentStatus = 'Failed';
          await currentOrder.save({ session });
          return;
        }

        const quantities = new Map<string, number>();
        for (const item of currentOrder.items) {
          quantities.set(
            item.productId,
            (quantities.get(item.productId) ?? 0) + item.quantity
          );
        }

        const productIds = [...quantities.keys()];
        const currentProducts = await Product.find({
          _id: { $in: productIds },
        }).session(session);
        const productsById = new Map(
          currentProducts.map((product) => [product._id.toString(), product])
        );

        const canDeductInventory = [...quantities].every(([productId, quantity]) => {
          const product = productsById.get(productId);
          return Boolean(product && product.stock >= quantity);
        });

        if (canDeductInventory) {
          for (const [productId, quantity] of quantities) {
            await Product.updateOne(
              { _id: productId, stock: { $gte: quantity } },
              { $inc: { stock: -quantity } },
              { session }
            );
          }
          currentOrder.inventoryStatus = 'Deducted';
        } else {
          // Payment is confirmed, but stock changed after checkout. Keep the paid
          // order visible for manual fulfilment instead of silently losing it.
          currentOrder.inventoryStatus = 'Insufficient';
        }

        currentOrder.paymentStatus = 'Paid';
        await currentOrder.save({ session });
      });
    } finally {
      await session.endSession();
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Payment notification error:', error);
    res.status(500).send('Error processing payment notification');
  }
}


/** Exposes only the payment state for the unguessable order reference. */
export async function getPaymentStatus(req: Request, res: Response): Promise<void> {
  try {
    const rawOrderId = req.params.orderId;
    const orderId = Array.isArray(rawOrderId) ? rawOrderId[0] : rawOrderId;
    if (!orderId || !/^ORD-[A-F0-9]{24}$/i.test(orderId)) {
      res.status(400).json({ message: 'Invalid order reference' });
      return;
    }

    const order = await Order.findOne({ orderId })
      .select('orderId paymentStatus inventoryStatus')
      .lean();

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    res.json({
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
      inventoryStatus: order.inventoryStatus,
    });
  } catch (error) {
    console.error('Payment status lookup error:', error);
    res.status(500).json({ message: 'Unable to check payment status' });
  }
}
