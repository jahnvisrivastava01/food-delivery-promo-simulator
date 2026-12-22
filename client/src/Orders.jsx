import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Orders({ segment }) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => setPage(1), [segment]);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get('/api/promo/orders', { params: { page, limit, search, segment }, signal: controller.signal })
      .then((res) => { setData(res.data); setError(''); })
      .catch((err) => {
        if (!axios.isCancel(err)) setError('Could not load orders. Check that the backend is running on port 5000.');
      });
    return () => controller.abort();
  }, [page, limit, search, segment]);

  const current = data?.page || 1;
  const last = data?.totalPages || 1;
  const box = 'bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm';
  const button = `${box} font-semibold disabled:opacity-40`;

  return (
    <main className="flex-1 w-full px-6 lg:px-10 py-6">
      <div className="flex flex-wrap gap-3 mb-4">
        <input className={box} placeholder="Search by order ID" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className={box} value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}>
          {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} per page</option>)}
        </select>
      </div>
      {error && <p className="text-rose-500 mb-3">{error}</p>}
      <div className="overflow-x-auto border border-stone-200 dark:border-zinc-800 rounded-xl">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-100 dark:bg-zinc-900">
            <tr>{['Order ID', 'Area', 'Items', 'Cart ₹', 'Discount ₹', 'Segment', 'Result'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {data?.orders.map((o) => (
              <tr key={o._id} className="border-t border-stone-200 dark:border-zinc-800">
                <td className="p-3">{o.sessionId}</td>
                <td className="p-3">{o.zone}</td>
                <td className="p-3 max-w-xs truncate" title={o.cuisine}>{o.cuisine}</td>
                <td className="p-3">{o.cartValueINR}</td>
                <td className="p-3">{o.discountBurnINR}</td>
                <td className="p-3">{o.userSegment}</td>
                <td className={`p-3 ${o.isConverted ? 'text-emerald-500' : 'text-rose-500'}`}>{o.isConverted ? 'Delivered' : o.abandonReason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.orders.length && <p className="p-4">No orders match. Clear the search or pick “All”.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-4">
        <button className={button} disabled={current <= 1} onClick={() => setPage(1)}>First</button>
        <button className={button} disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
        <span className="text-sm">Page {current} of {last} ({data?.total ?? 0} orders)</span>
        <button className={button} disabled={current >= last} onClick={() => setPage(current + 1)}>Next</button>
        <button className={button} disabled={current >= last} onClick={() => setPage(last)}>Last</button>
      </div>
    </main>
  );
}
