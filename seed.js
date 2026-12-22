require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { parse } = require('csv-parse/sync');
const connectDB = require('./config/db');
const CartSession = require('./models/cartSession');

const num = (v) => Number(v) || 0;
const hourOf = (text = '') => {
  const m = text.match(/(\d{1,2}):\d{2}(?::\d{2})?\s*(AM|PM)?/i);
  if (!m) return 20;
  if (!m[2]) return Number(m[1]);
  return (Number(m[1]) % 12) + (m[2].toUpperCase() === 'PM' ? 12 : 0);
};

const mapRow = (r, ordersByCustomer) => {
  const orderId = String(r['Order ID']).toUpperCase();
  const subtotal = num(r['Bill subtotal'] ?? r['Subtotal']);
  const discount = [
    'Discount',
    'Restaurant discount (Promo)',
    'Restaurant discount (Flat offs, Freebies & others)',
    'Gold discount',
    'Brand pack discount',
  ].reduce((sum, key) => sum + num(r[key]), 0);
  const status = r['Order Status'] || r['Order status'] || '';
  const isConverted = status.toLowerCase() === 'delivered';
  const hour = hourOf(r['Order Placed At']);

  // Segments are simple rules, not labels from the dataset
  let userSegment = 'Discount Hunter';
  if ((ordersByCustomer[r['Customer ID']] || 0) >= 5) userSegment = 'Loyal Subscriber';
  else if (hour >= 22 || hour <= 3) userSegment = 'Late-Night Craver';
  else if (hour >= 12 && hour <= 15 && discount <= 50) userSegment = 'Office Lunch Regular';

  return {
    sessionHash: crypto.createHash('sha256').update(orderId).digest('hex'),
    sessionId: orderId,
    userSegment,
    city: r['City'],
    zone: `${r['City']} - ${r['Subzone']}`,
    cuisine: r['Items in order'],
    cartValueINR: subtotal,
    packagingChargeINR: num(r['Packaging charges']),
    deliveryFeeINR: 0, // the dataset has no delivery fee column
    restaurantPrepMins: num(r['KPT duration (minutes)']),
    promoApplied: r['Discount construct'] || (discount ? `PROMO_${discount}` : 'NONE'),
    discountBurnINR: discount,
    netContributionINR: isConverted ? Number((subtotal * 0.24 - 32 - discount).toFixed(2)) : 0,
    funnelStageReached: isConverted ? 'Order Placed' : 'Checkout & Promo',
    isConverted,
    abandonReason: isConverted ? 'Converted' : r['Cancellation / Rejection reason'] || status,
    orderHour: hour,
  };
};

const loadDocs = () => {
  const full = path.join(__dirname, 'data', 'order_history_kaggle_data.csv');
  const sample = path.join(__dirname, 'data', 'order_history_kaggle_sample.csv');
  const rows = parse(fs.readFileSync(fs.existsSync(full) ? full : sample), {
    columns: true, skip_empty_lines: true, trim: true, bom: true,
  });
  const counts = {};
  rows.forEach((r) => {
    if (r['Customer ID']) counts[r['Customer ID']] = (counts[r['Customer ID']] || 0) + 1;
  });
  return rows.map((r) => mapRow(r, counts));
};

const runSeed = async () => {
  const docs = loadDocs();
  await connectDB();
  await CartSession.deleteMany({}); // replace old/sample rows
  for (let i = 0; i < docs.length; i += 1000) {
    await CartSession.insertMany(docs.slice(i, i + 1000));
  }
  console.log(`Seeded ${docs.length} orders into MongoDB.`);
  process.exit(0);
};

if (require.main === module) runSeed().catch((e) => { console.error(e); process.exit(1); });
module.exports = { loadDocs };
