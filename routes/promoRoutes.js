const express = require('express');
const router = express.Router();
const {
  bulkIngestSessions,
  getFunnelAndSegments,
  simulatePromoPolicy,
  listOrders,
  getCharts,
} = require('../controllers/promoController');

router.post('/ingest', bulkIngestSessions);
router.get('/insights', getFunnelAndSegments);
router.post('/simulate', simulatePromoPolicy);

router.get('/orders', listOrders);

router.get('/charts', getCharts);

module.exports = router;
