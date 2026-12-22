import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Bars({ title, rows, label }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-5">
      <h2 className="font-bold mb-3">{title}</h2>
      {rows.map((r) => (
        <div key={r._id} className="mb-2 text-sm">
          <div className="flex justify-between gap-3"><span>{label(r._id)}</span><b>{Math.round(r.value)}</b></div>
          <div className="h-2 rounded bg-orange-500" style={{ width: `${(r.value / max) * 100}%` }} />
        </div>
      ))}
    </section>
  );
}

export default function Charts({ segment }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError('');
    axios
      .get('/api/promo/charts', { params: { segment }, signal: controller.signal })
      .then((res) => setData(res.data))
      .catch((err) => { if (!axios.isCancel(err)) setError('Could not load charts. Check that the backend is running.'); });
    return () => controller.abort();
  }, [segment]);

  if (error) return <p className="flex-1 p-6 text-rose-500">{error}</p>;
  if (!data) return <p className="flex-1 p-6">Loading charts…</p>;
  return (
    <main className="flex-1 p-6 lg:px-10 grid gap-6 lg:grid-cols-3 items-start">
      <Bars title="Orders by hour" rows={data.hours} label={(h) => `${h}:00`} />
      <Bars title="Average discount by area (₹)" rows={data.areas} label={(a) => a} />
      <Bars title="Top 10 items (quantity)" rows={data.items} label={(i) => i} />
    </main>
  );
}
