import { useState } from 'react';
import type { View, Product } from '../../types';

type VariantForm = { id?: string; label: string; weightGrams: string; price: string; stock: string };
interface EditProductPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
  onSave: (details: {
    databaseId?: string; sku?: string; name: string; category: string; price: number;
    stock: number; reorderLevel: number; description: string; imageUrl: string;
    status: 'Active' | 'Inactive' | 'Low Stock';
    variants: Array<{ id?: string; label: string; weightGrams: number | null; price: number; stock: number }>;
  }) => Promise<void>;
}

const inputClass = 'w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100';

export default function EditProductPage({ product, onNavigate, onSave }: EditProductPageProps) {
  const [form,setForm]=useState(()=>({name:product?.name||'',category:product?.category||'Fruit Juice',reorderLevel:String(product?.reorderLevel??0),description:product?.description||'',imageUrl:product?.image||'',status:product?.status||'Active'}));
  const [variants,setVariants]=useState<VariantForm[]>(()=>product?.variants?.map(variant=>({id:variant.id,label:variant.label,weightGrams:variant.weightGrams===null?'':String(variant.weightGrams),price:String(variant.price),stock:String(variant.stock)}) ) || []);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');

  if(!product) return <div className="bg-white rounded-2xl p-8 text-center"><p className="text-stone-600">Select a product to edit first.</p><button onClick={()=>onNavigate('admin-products')} className="mt-3 text-amber-600 font-semibold">Back to products</button></div>;
  const selectedProduct = product;

  function updateForm(key:keyof typeof form,value:string){setForm(current=>({...current,[key]:value}));}
  function updateVariant(index:number,key:keyof VariantForm,value:string){setVariants(current=>current.map((variant,row)=>row===index?{...variant,[key]:value}:variant));}
  function addVariant(label='',grams=''){setVariants(current=>[...current,{label,weightGrams:grams,price:'',stock:''}]);}
  function removeVariant(index:number){setVariants(current=>current.length>1?current.filter((_,row)=>row!==index):current);}

  async function handleSubmit(event:React.FormEvent){
    event.preventDefault();setError('');
    const prepared=variants.map(variant=>({id:variant.id,label:variant.label.trim(),weightGrams:variant.weightGrams.trim()?Number(variant.weightGrams):null,price:Number(variant.price),stock:Number(variant.stock)}));
    const reorderLevel=Number(form.reorderLevel);
    if(!form.name.trim()||!prepared.length||prepared.some(variant=>!variant.label||!Number.isFinite(variant.price)||variant.price<0||!Number.isInteger(variant.stock)||variant.stock<0||(variant.weightGrams!==null&&(!Number.isFinite(variant.weightGrams)||variant.weightGrams<=0)))){
      setError('Enter valid labels, prices and stock values for every option. Weight must be greater than zero when supplied.');return;
    }
    if(!Number.isInteger(reorderLevel)||reorderLevel<0){setError('Reorder level must be zero or a positive whole number.');return;}
    setSaving(true);
    try{
      await onSave({databaseId:selectedProduct.databaseId,sku:selectedProduct.id,name:form.name,category:form.category,price:Math.min(...prepared.map(variant=>variant.price)),stock:prepared.reduce((sum,variant)=>sum+variant.stock,0),reorderLevel,description:form.description,imageUrl:form.imageUrl,status:form.status as 'Active'|'Inactive',variants:prepared});
    }catch(saveError){setError(saveError instanceof Error?saveError.message:'Unable to save selectedProduct.');}
    finally{setSaving(false);}
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3"><button onClick={()=>onNavigate('admin-products')} className="p-2 rounded-xl text-stone-500 hover:bg-stone-100">←</button><div><h1 className="text-2xl font-bold text-stone-900 font-display">Edit Product</h1><p className="text-sm text-stone-500">{selectedProduct.name} · {selectedProduct.id}</p></div></div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6"><h2 className="font-bold text-stone-800 mb-4">Product Information</h2><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product ID</label><input value={selectedProduct.id} readOnly className={`${inputClass} bg-stone-50`} /></div>
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Name *</label><input value={form.name} onChange={event=>updateForm('name',event.target.value)} required className={inputClass} /></div>
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Category</label><select value={form.category} onChange={event=>updateForm('category',event.target.value)} className={inputClass}>{['Fruit Juice','Lemonade','Iced Tea','Mixed Drinks'].map(value=><option key={value}>{value}</option>)}</select></div>
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Status</label><select value={form.status} onChange={event=>updateForm('status',event.target.value)} className={inputClass}><option>Active</option><option>Inactive</option></select></div>
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Reorder Alert Level</label><input type="number" min="0" step="1" value={form.reorderLevel} onChange={event=>updateForm('reorderLevel',event.target.value)} className={inputClass} /></div>
          <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Image URL</label><input type="url" value={form.imageUrl} onChange={event=>updateForm('imageUrl',event.target.value)} className={inputClass} /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Description</label><textarea value={form.description} onChange={event=>updateForm('description',event.target.value)} rows={3} className={inputClass} /></div>
        </div></div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-center justify-between gap-3 mb-2"><h2 className="font-bold text-stone-800">Pack / Sachet Options</h2><button type="button" onClick={()=>addVariant()} className="text-sm text-amber-700 font-semibold">+ Add Option</button></div>
          <p className="text-xs text-stone-500 mb-4">Stock and pricing are kept separately for each pack/sachet option. Existing orders keep their saved price and selected option even if you remove a size here.</p>
          <div className="flex flex-wrap gap-2 mb-4">{[{label:'100 g pack',grams:'100'},{label:'250 g pack',grams:'250'},{label:'500 g pack',grams:'500'},{label:'1 kg pack',grams:'1000'},{label:'20 g sachet',grams:'20'}].map(option=><button type="button" key={option.label} onClick={()=>addVariant(option.label,option.grams)} className="px-3 py-1.5 text-xs border border-stone-200 rounded-lg hover:border-amber-400 hover:bg-amber-50">{option.label}</button>)}</div>
          <div className="space-y-4">{variants.map((variant,index)=><div key={variant.id||index} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-stone-50 rounded-xl p-4">
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1">Option Label *</label><input value={variant.label} onChange={event=>updateVariant(index,'label',event.target.value)} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Weight (grams)</label><input type="number" min="0.001" step="0.001" value={variant.weightGrams} onChange={event=>updateVariant(index,'weightGrams',event.target.value)} placeholder="Optional" className={inputClass} /></div>
            <div className="flex items-end justify-end"><button type="button" disabled={variants.length===1} onClick={()=>removeVariant(index)} className="text-xs text-red-600 disabled:opacity-30">Remove</button></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Price (₱) *</label><input type="number" min="0" step="0.01" value={variant.price} onChange={event=>updateVariant(index,'price',event.target.value)} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Stock *</label><input type="number" min="0" step="1" value={variant.stock} onChange={event=>updateVariant(index,'stock',event.target.value)} required className={inputClass} /></div>
          </div>)}</div>
        </div>
        {error&&<p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>}
        <div className="flex gap-3"><button type="button" onClick={()=>onNavigate('admin-products')} className="flex-1 border border-stone-200 text-stone-600 font-bold py-3 rounded-xl">Cancel</button><button type="submit" disabled={saving} className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving?'Saving…':'Save Changes'}</button></div>
      </form>
    </div>
  );
}
