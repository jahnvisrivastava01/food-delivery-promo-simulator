const crypto = require('crypto');
const CartSession = require('../models/cartSession');

const makeHash = (sessionId, zone, cartValueINR) =>
  crypto.createHash('sha256').update(`${sessionId}|${zone}|${Number(cartValueINR).toFixed(2)}`.toUpperCase()).digest('hex');

exports.bulkIngestSessions = async (req, res) => {
  try {
    const { sessions } = req.body;
    if (!Array.isArray(sessions) || sessions.length === 0) {
      return res.status(400).json({ message: 'Provide a non-empty sessions array.' });
    }

    let inserted = 0;
    let updated = 0;

    for (const s of sessions) {
      if (!s.sessionId) continue;
      const sessionHash = s.sessionHash || makeHash(s.sessionId, s.zone || 'Mumbai', s.cartValueINR || 0);
      const doc = {
        sessionHash,
        sessionId: String(s.sessionId).trim().toUpperCase(),
        userSegment: s.userSegment || 'Discount Hunter',
        city: s.city || 'Mumbai',
        zone: s.zone || 'Bandra West',
        cuisine: s.cuisine || 'North Indian & Biryani',
        cartValueINR: Number(s.cartValueINR) || 0,
        packagingChargeINR: Number(s.packagingChargeINR) || 0,
        deliveryFeeINR: Number(s.deliveryFeeINR) || 0,
        restaurantPrepMins: Number(s.restaurantPrepMins) || 20,
        promoApplied: s.promoApplied || 'NONE',
        discountBurnINR: Number(s.discountBurnINR) || 0,
        platformTakeRatePct: Number(s.platformTakeRatePct) || 24,
        netContributionINR: Number(s.netContributionINR) || 0,
        funnelStageReached: s.funnelStageReached || (s.isConverted ? 'Order Placed' : 'Checkout & Promo'),
        isConverted: Boolean(s.isConverted),
        abandonReason: s.abandonReason || (s.isConverted ? 'Converted' : 'High Delivery + No Promo'),
        orderHour: Number(s.orderHour) || 20,
      };

      const existing = await CartSession.findOne({ sessionHash });
      if (existing) {
        await CartSession.updateOne({ sessionHash }, { $set: doc });
        updated++;
      } else {
        await CartSession.create(doc);
        inserted++;
      }
    }

    res.status(200).json({
      message: 'Kaggle food order sessions ingested.',
      summary: { received: sessions.length, inserted, updated },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFunnelAndSegments = async (req, res) => {
  try {
    const { segment } = req.query;
    const matchStage = segment && segment !== 'All' ? { userSegment: segment } : {};

    const totalSessions = await CartSession.countDocuments(matchStage);
    const funnelCounts = await CartSession.aggregate([
      { $match: matchStage },
      { $group: { _id: '$funnelStageReached', count: { $sum: 1 } } },
    ]);

    const stageMap = {};
    funnelCounts.forEach((f) => {
      stageMap[f._id] = f.count;
    });

    const placed = stageMap['Order Placed'] || 0;
    const checkout = placed + (stageMap['Checkout & Promo'] || 0);
    const cartBuilt = checkout + (stageMap['Cart Built'] || 0);
    const browse = totalSessions;

    const funnel = [
      { stage: '1. Menu Browse', users: browse, pct: browse ? 100 : 0 },
      { stage: '2. Cart Built', users: cartBuilt, pct: browse ? Math.round((cartBuilt / browse) * 100) : 0 },
      { stage: '3. Checkout & Promo', users: checkout, pct: browse ? Math.round((checkout / browse) * 100) : 0 },
      { stage: '4. Order Placed', users: placed, pct: browse ? Math.round((placed / browse) * 100) : 0 },
    ];

    const segmentStats = await CartSession.aggregate([
      {
        $group: {
          _id: '$userSegment',
          sessions: { $sum: 1 },
          converted: { $sum: { $cond: ['$isConverted', 1, 0] } },
          avgCartINR: { $avg: '$cartValueINR' },
          avgBurnINR: { $avg: '$discountBurnINR' },
          avgMarginINR: { $avg: '$netContributionINR' },
          avgPrepMins: { $avg: '$restaurantPrepMins' },
        },
      },
      { $sort: { sessions: -1 } },
      {
        $project: {
          _id: 0,
          segment: '$_id',
          sessions: 1,
          converted: 1,
          conversionRatePct: {
            $round: [{ $multiply: [{ $divide: ['$converted', '$sessions'] }, 100] }, 1],
          },
          avgCartINR: { $round: ['$avgCartINR', 0] },
          avgBurnINR: { $round: ['$avgBurnINR', 0] },
          avgMarginINR: { $round: ['$avgMarginINR', 1] },
          avgPrepMins: { $round: ['$avgPrepMins', 0] },
        },
      },
    ]);

    const abandonReasons = await CartSession.aggregate([
      { $match: { ...matchStage, isConverted: false } },
      { $group: { _id: '$abandonReason', count: { $sum: 1 }, lostGMV: { $sum: '$cartValueINR' } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, reason: '$_id', count: 1, lostGMV: { $round: ['$lostGMV', 0] } } },
    ]);

    res.json({ funnel, segmentStats, abandonReasons });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.simulatePromoPolicy = async (req, res) => {
  try {
    const {
      segment = 'All',
      promoType = 'FLAT_OFF',
      discountValueINR = 75,
      minOrderValueINR = 249,
      maxDiscountCapINR = 100,
      commissionPct = 24,
      riderCostINR = 32,
      deliveryFeeINR = 40,
    } = req.body;

    const matchStage = segment && segment !== 'All' ? { userSegment: segment } : {};
    const sessions = await CartSession.find(matchStage)
      .select('userSegment cartValueINR deliveryFeeINR restaurantPrepMins platformTakeRatePct')
      .lean();

    if (sessions.length === 0) {
      return res.json({ message: 'No sessions found. Seed data first.' });
    }

    let simulatedConverted = 0;
    let totalGMV = 0;
    let totalPromoBurn = 0;
    let totalNetProfit = 0;
    const riderCostPerOrder = Number(riderCostINR);

    for (const s of sessions) {
      const eligible = s.cartValueINR >= Number(minOrderValueINR);
      let effectiveDiscount = 0;

      if (eligible) {
        if (promoType === 'FLAT_OFF') {
          effectiveDiscount = Math.min(Number(discountValueINR), s.cartValueINR * 0.6);
        } else if (promoType === 'FREE_DELIVERY') {
          effectiveDiscount = s.deliveryFeeINR || Number(deliveryFeeINR);
        } else if (promoType === 'PERCENT_CAP') {
          effectiveDiscount = Math.min((s.cartValueINR * Number(discountValueINR)) / 100, Number(maxDiscountCapINR));
        }
      }

      let baseProb = 0.34;
      if (s.userSegment === 'Loyal Subscriber') baseProb = 0.68;
      else if (s.userSegment === 'Late-Night Craver') baseProb = 0.52;
      else if (s.userSegment === 'Office Lunch Regular') baseProb = 0.48;
      else if (s.userSegment === 'Discount Hunter') baseProb = 0.22;

      const discountRatio = s.cartValueINR > 0 ? effectiveDiscount / s.cartValueINR : 0;
      let lift = discountRatio * 1.45;
      if (!eligible && s.userSegment === 'Discount Hunter') lift -= 0.12;
      if (s.restaurantPrepMins > 35) lift -= 0.15;

      const finalProb = Math.min(0.95, Math.max(0.08, baseProb + lift));
      const converts = finalProb >= 0.52;

      if (converts) {
        simulatedConverted++;
        const commission = (s.cartValueINR * Number(commissionPct)) / 100;
        const deliveryCollected = promoType === 'FREE_DELIVERY' && eligible ? 0 : (s.deliveryFeeINR || Number(deliveryFeeINR));
        const orderNetProfit = commission + deliveryCollected - riderCostPerOrder - effectiveDiscount;

        totalGMV += s.cartValueINR;
        totalPromoBurn += effectiveDiscount;
        totalNetProfit += orderNetProfit;
      }
    }

    const conversionRatePct = Number(((simulatedConverted / sessions.length) * 100).toFixed(1));
    const avgProfitPerOrder = simulatedConverted > 0 ? Number((totalNetProfit / simulatedConverted).toFixed(1)) : 0;
    const burnPctOfGMV = totalGMV > 0 ? Number(((totalPromoBurn / totalGMV) * 100).toFixed(1)) : 0;

    let verdict = 'Balanced Sweet Spot';
    if (avgProfitPerOrder < 0) verdict = 'Margin Bleed Warning (Over-Discounting)';
    else if (conversionRatePct < 42) verdict = 'High Cart Abandonment (Promo Too Strict)';

    res.json({
      policy: { segment, promoType, discountValueINR, minOrderValueINR, maxDiscountCapINR },
      metrics: {
        totalSessionsEvaluated: sessions.length,
        simulatedOrders: simulatedConverted,
        conversionRatePct,
        totalGMVINR: Math.round(totalGMV),
        totalPromoBurnINR: Math.round(totalPromoBurn),
        totalNetProfitINR: Math.round(totalNetProfit),
        avgProfitPerOrderINR: avgProfitPerOrder,
        burnPctOfGMV,
        verdict,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.listOrders = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const { segment, search } = req.query;
    const filter = {};
    if (segment && segment !== 'All') filter.userSegment = String(segment);
    if (search) {
      const safe = String(search).trim().toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.sessionId = { $regex: `^${safe}` };
    }
    const total = await CartSession.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const current = Math.min(page, totalPages);
    const orders = await CartSession.find(filter)
      .sort({ sessionId: 1 })
      .skip((current - 1) * limit)
      .limit(limit)
      .lean();
    res.json({ orders, page: current, limit, total, totalPages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCharts = async (req, res) => {
  try {
    const { segment } = req.query;
    const match = segment && segment !== 'All' ? { userSegment: String(segment) } : {};
    const [data] = await CartSession.aggregate([
      { $match: match },
      {
        $facet: {
          hours: [{ $group: { _id: '$orderHour', value: { $sum: 1 } } }, { $sort: { _id: 1 } }],
          areas: [{ $group: { _id: '$zone', value: { $avg: '$discountBurnINR' } } }, { $sort: { value: -1 } }],
          items: [
            { $project: { item: { $split: ['$cuisine', ', '] } } },
            { $unwind: '$item' },
            // "2 x Margherita" -> quantity 2, name "Margherita"
            { $project: { parts: { $split: ['$item', ' x '] } } },
            {
              $group: {
                _id: { $arrayElemAt: ['$parts', 1] },
                value: { $sum: { $convert: { input: { $arrayElemAt: ['$parts', 0] }, to: 'int', onError: 1, onNull: 1 } } },
              },
            },
            { $match: { _id: { $ne: null } } },
            { $sort: { value: -1 } },
            { $limit: 10 },
          ],
        },
      },
    ]);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
