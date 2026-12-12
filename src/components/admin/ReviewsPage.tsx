import { useMemo, useState } from 'react';
import type { AdminProductReview } from '../../lib/database';
export default function ReviewsPage({reviews}:{reviews:AdminProductReview[]}) {
 const [query,setQuery]=useState(''); const [rating,setRating]=useState('all');
 const filtered=useMemo(()=>reviews.filter(r=>{
  const q=query.trim().toLowerCase();
  const matches=!q||[r.productName,r.customerName,r.customerEmail,r.orderNumber,r.review||''].some(v=>v.toLowerCase().includes(q));
  return matches&&(rating==='all'||(rating==='unrated'?r.rating===null:r.rating===Number(rating)));
 }),[reviews,query,rating]);
 const rated=reviews.filter(r=>r.rating!==null);
 const avg=rated.length?rated.reduce((s,r)=>s+(r.rating||0),0)/rated.length:0;
 const date=(v:string)=>new Date(v).toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Manila'});
 return <div className="space-y-6">
  <div><p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Customer feedback</p><h2 className="mt-1 text-2xl font-bold text-stone-900 font-display">Customer Reviews</h2><p className="mt-1 text-sm text-stone-500">Ratings and feedback submitted for each product.</p></div>
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
   <div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-sm text-stone-500">Total reviews</p><p className="mt-2 text-3xl font-semibold">{reviews.length}</p></div>
   <div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-sm text-stone-500">Average rating</p><p className="mt-2 text-3xl font-semibold">{rated.length?avg.toFixed(1):'—'} <span className="text-amber-500">★</span></p></div>
   <div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-sm text-stone-500">Written comments</p><p className="mt-2 text-3xl font-semibold">{reviews.filter(r=>Boolean(r.review?.trim())).length}</p></div>
  </div>
  <div className="flex flex-col gap-3 sm:flex-row"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search product, customer, order, or comment..." className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"/><select value={rating} onChange={e=>setRating(e.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm"><option value="all">All ratings</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option><option value="unrated">Written review only</option></select></div>
  <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white"><div className="flex justify-between border-b border-stone-100 px-5 py-4"><h3 className="font-semibold">Submitted feedback</h3><span className="text-xs text-stone-500">{filtered.length} shown</span></div>
  {filtered.length?<div className="divide-y divide-stone-100">{filtered.map(r=><article key={r.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row"><div className="min-w-0"><p className="font-semibold text-stone-900">{r.productName}</p><p className="mt-1 text-xs text-stone-500">{r.customerName}{r.customerEmail?' · '+r.customerEmail:''}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-stone-700">{r.review?.trim()||'No written comment — rating only.'}</p></div><div className="shrink-0 sm:text-right"><p className="text-lg tracking-wide text-amber-500">{r.rating===null?'—':'★'.repeat(r.rating)+'☆'.repeat(5-r.rating)}</p><p className="mt-1 text-xs text-stone-400">{date(r.createdAt)}</p>{r.orderNumber&&<p className="mt-1 text-xs text-stone-400">Order {r.orderNumber}</p>}</div></article>)}</div>:<div className="px-6 py-14 text-center"><p className="font-medium text-stone-800">{reviews.length?'No reviews match your filters':'No customer reviews yet'}</p><p className="mt-1 text-sm text-stone-500">{reviews.length?'Try another search or rating filter.':'Reviews submitted by customers will appear here.'}</p></div>}</section>
 </div>;
}