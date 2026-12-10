import { useMemo, useState } from 'react';
import type { Product, ProductVariant } from '../../types';

interface InventoryPageProps {
  products: Product[];
  onAdjustStock: (variantId: string, quantityChange: number, movementType: 'restock' | 'adjustment', note: string) => Promise<void>;
}

export default function InventoryPage({ products, onAdjustStock }: InventoryPageProps) {
  const [search,setSearch]=useState('');
  const [busyId,setBusyId]=useState<string|null>(null);
  const variants=useMemo(()=>products.flatMap(product=>(product.variants||[]).map(variant=>({product,variant}))),[products]);
  const filtered=variants.filter(({product,variant})=>product.name.toLowerCase().includes(search.toLowerCase())||product.id.toLowerCase().includes(search.toLowerCase())||variant.label.toLowerCase().includes(search.toLowerCase()));
  const lowStockCount=variants.filter(({variant})=>variant.stock<=0).length;
  const totalStock=variants.reduce((sum,item)=>sum+item.variant.stock,0);
  const totalValue=variants.reduce((sum,item)=>sum+item.variant.stock*item.variant.price,0);

  function exportReport(){
    const csv=[['Product','Product ID','Option','Weight (g)','Price','Stock','Stock Value'],...variants.map(({product,variant})=>[product.name,product.id,variant.label,variant.weightGrams??'',variant.price,variant.stock,variant.stock*variant.price])]
      .map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download='drymunch-inventory.csv';link.click();URL.revokeObjectURL(url);
  }

  async function changeStock(product:Product,variant:ProductVariant,movement:'restock'|'adjustment'){
    const promptLabel=movement==='restock'?'Enter the number of packs/units to add':'Enter stock change (use a negative number to remove packs/units)';
    const raw=window.prompt(promptLabel,movement==='restock'?'10':'0');
    if(raw===null)return;
    const change=Number(raw);
    if(!Number.isInteger(change)||change===0||(movement==='restock'&&change<0)){window.alert('Enter a valid non-zero whole number. Restock must be positive.');return;}
    const note=window.prompt('Reason (optional):',movement==='restock'?'Restock':'Manual adjustment')||'';
    setBusyId(variant.id);
    try{await onAdjustStock(variant.id,change,movement,`${product.name} · ${variant.label}: ${note}`);}
    catch(error){window.alert(error instanceof Error?error.message:'Unable to update stock.');}
    finally{setBusyId(null);}
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-stone-900 font-display">Inventory Management</h1><p className="text-sm text-stone-500 mt-0.5">Stock is tracked separately for each size or pack option.</p></div><button onClick={exportReport} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm">Export Inventory CSV</button></div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{[{label:'Products',value:products.length},{label:'Size Options',value:variants.length},{label:'Total Packs / Units',value:totalStock.toLocaleString()},{label:'Stock Value',value:`₱${totalValue.toLocaleString('en-PH',{maximumFractionDigits:2})}`}].map(stat=><div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{stat.label}</p><p className="text-2xl font-bold text-amber-600 mt-1">{stat.value}</p></div>)}</div>
      {lowStockCount>0&&<div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">{lowStockCount} size option(s) currently have no available stock.</div>}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-5 border-b border-stone-100"><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search products or pack/sachet options..." className="w-full max-w-md border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" /></div>
        {filtered.length===0?<p className="text-center py-12 text-sm text-stone-400">No product size options found.</p>:<div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50"><tr>{['Product','Pack / Sachet','Price','Available Stock','Stock Value','Actions'].map(label=><th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-stone-100">{filtered.map(({product,variant})=><tr key={variant.id}>
            <td className="px-5 py-4"><p className="font-semibold text-stone-800">{product.name}</p><p className="text-xs text-stone-400">{product.id}</p></td>
            <td className="px-5 py-4"><p className="font-medium text-stone-800">{variant.label}</p>{variant.weightGrams!==null&&<p className="text-xs text-stone-400">{variant.weightGrams>=1000?`${variant.weightGrams/1000} kg`:`${variant.weightGrams} g`}</p>}</td>
            <td className="px-5 py-4 font-semibold">₱{variant.price.toFixed(2)}</td>
            <td className="px-5 py-4"><span className={`font-bold ${variant.stock===0?'text-red-600':variant.stock<=product.reorderLevel?'text-amber-600':'text-stone-800'}`}>{variant.stock}</span> <span className="text-xs text-stone-400">units</span></td>
            <td className="px-5 py-4 font-semibold">₱{(variant.stock*variant.price).toFixed(2)}</td>
            <td className="px-5 py-4"><div className="flex gap-2"><button disabled={busyId===variant.id} onClick={()=>changeStock(product,variant,'restock')} className="px-3 py-1.5 text-xs border border-amber-300 text-amber-700 rounded-lg disabled:opacity-40">{busyId===variant.id?'Saving…':'Restock'}</button><button disabled={busyId===variant.id} onClick={()=>changeStock(product,variant,'adjustment')} className="px-3 py-1.5 text-xs border border-stone-200 text-stone-600 rounded-lg disabled:opacity-40">Adjust</button></div></td>
          </tr>)}</tbody>
        </table></div>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Inventory changes are saved with a movement record, and the product's total stock updates automatically.</div>
      </div>
    </div>
  );
}
