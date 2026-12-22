const mongoose = require('mongoose');

const cartSessionSchema = new mongoose.Schema(
  {
    sessionHash: { type: String, required: true, unique: true, index: true },
    sessionId: { type: String, required: true, index: true },
    userSegment: {
      type: String,
      enum: ['Discount Hunter', 'Late-Night Craver', 'Loyal Subscriber', 'Office Lunch Regular'],
      required: true,
      index: true,
    },
    city: { type: String, default: 'Mumbai', index: true },
    zone: { type: String, default: 'Bandra West', index: true },
    cuisine: { type: String, default: 'Biryani & Bowls' },
    cartValueINR: { type: Number, required: true },
    packagingChargeINR: { type: Number, default: 15 },
    deliveryFeeINR: { type: Number, default: 40 },
    restaurantPrepMins: { type: Number, default: 22 },
    promoApplied: { type: String, default: 'NONE' },
    discountBurnINR: { type: Number, default: 0 },
    platformTakeRatePct: { type: Number, default: 24 },
    netContributionINR: { type: Number, default: 0 },
    funnelStageReached: {
      type: String,
      enum: ['Menu Browse', 'Cart Built', 'Checkout & Promo', 'Order Placed'],
      default: 'Order Placed',
      index: true,
    },
    isConverted: { type: Boolean, default: true, index: true },
    abandonReason: { type: String, default: 'Converted' },
    orderHour: { type: Number, default: 20 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CartSession', cartSessionSchema);
