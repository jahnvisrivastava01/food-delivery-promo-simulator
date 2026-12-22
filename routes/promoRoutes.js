const express = require('express');
const router = express.Router();
const {
  bulkIngestSessions,
  getFunnelAndSegments,
  simulatePromoPolicy,
  listOrders,
} = require('../controllers/promoController');

router.post('/ingest', bulkIngestSessions);
router.get('/insights', getFunnelAndSegments);
router.post('/simulate', simulatePromoPolicy);

router.get('/orders', listOrders);

module.exports = router;
