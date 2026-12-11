import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Product } from '../../types';
import type { AdminOrder, AdminCustomer } from '../../lib/database';

interface ReportsPageProps {
  products: Product[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
}

const REPORT_TYPES=['Sales Report','Inventory Report','Customer Report','Product Performance'];
const DATE_FILTERS=['Today','This Week','This Month','All Time','Custom Date'];

function todayIso(){
  const now=new Date();
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get=(type:string)=>parts.find(part=>part.type===type)?.value||'';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
function orderDay(order:AdminOrder){
  return order.date.length === 10 && order.date[4] === '-' && order.date[7] === '-' ? order.date : '';
}

export default function ReportsPage({products,orders,customers}:ReportsPageProps){
  const today=todayIso();
  const [reportType,setReportType]=useState('Sales Report');
  const [dateFilter,setDateFilter]=useState('All Time');
  const [customFrom,setCustomFrom]=useState(today);
  const [customTo,setCustomTo]=useState(today);

  const fromDate=useMemo(()=>{
    const current=new Date(`${today}T12:00:00`);
    if(dateFilter==='Today') return today;
    if(dateFilter==='This Week'){
      const day=(current.getDay()+6)%7;current.setDate(current.getDate()-day);
    }else if(dateFilter==='This Month') current.setDate(1);
    else if(dateFilter==='All Time') return '0000-01-01';
    else return customFrom;
    return `${current.getFullYear()}-${String(current.getMonth()+1).padStart(2,'0')}-${String(current.getDate()).padStart(2,'0')}`;
  },[dateFilter,today,customFrom]);
  const toDate=dateFilter==='Custom Date'?customTo:today;

  const periodOrders=orders.filter(order=>{
    const day=orderDay(order);
    return day && day>=fromDate && day<=toDate;
  });
  const completedOrders=periodOrders.filter(order=>order.status==='Completed' && (order.isSample || order.paymentStatus==='Paid'));
  const revenue=completedOrders.reduce((sum,order)=>sum+order.total,0);
  const averageOrder=completedOrders.length?revenue/completedOrders.length:0;

  const productsPerformance=useMemo(()=>products.map(product=>{
    const items=periodOrders.flatMap(order=>order.items).filter(item=>item.product.name===product.name);
    return {name:product.name,units:items.reduce((sum,item)=>sum+item.quantity,0),revenue:items.reduce((sum,item)=>sum+item.variant.price*item.quantity,0)};
  }).sort((a,b)=>b.units-a.units),[products,periodOrders]);

  const monthlySales=useMemo(()=>{
    const current=new Date(`${today}T12:00:00`);
    const monthCount=(current.getFullYear()-2023)*12+current.getMonth()+1;
    return Array.from({length:monthCount},(_,index)=>{
      const date=new Date(2023, index, 1);
      const monthKey=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
      return {month:date.toLocaleString('en',{month:'short',year:'2-digit'}),revenue:orders.filter(order=>orderDay(order).startsWith(monthKey)&&order.status==='Completed'&&(order.isSample||order.paymentStatus==='Paid')).reduce((sum,order)=>sum+order.total,0)};
    });
  },[orders,today]);

  const inventoryTotal=products.reduce((sum,product)=>sum+product.stock,0);
  const inventoryValue=products.reduce((sum,product)=>sum+product.variants.reduce((variantSum,variant)=>variantSum+variant.stock*variant.price,0),0);
  const customerSpend=customers.reduce((sum,customer)=>sum+customer.totalSpending,0);

  const kpis=reportType==='Inventory Report'?[
    {label:'Products',value:products.length},{label:'Pack Options',value:products.reduce((sum,product)=>sum+product.variants.length,0)},
    {label:'Units in Stock',value:inventoryTotal},{label:'Inventory Value',value:`₱${inventoryValue.toLocaleString('en-PH',{maximumFractionDigits:2})}`},
  ]:reportType==='Customer Report'?[
    {label:'Registered Customers',value:customers.length},{label:'Active Accounts',value:customers.filter(customer=>customer.isActive).length},
    {label:'Total Orders',value:orders.length},{label:'Customer Spending',value:`₱${customerSpend.toLocaleString('en-PH',{maximumFractionDigits:2})}`},
  ]:[
    {label:'Orders in Period',value:periodOrders.length},{label:'Completed Orders',value:completedOrders.length},
    {label:'Completed Sales',value:`₱${revenue.toLocaleString('en-PH',{maximumFractionDigits:2})}`},{label:'Average Order',value:`₱${averageOrder.toFixed(2)}`},
  ];

  function exportCsv(){
    let rows:string[][];
    if(reportType==='Inventory Report'){
      rows=[['Product','Product ID','Option','Weight (g)','Price','Stock','Stock Value'],...products.flatMap(product=>product.variants.map(variant=>[product.name,product.id,variant.label,String(variant.weightGrams??''),String(variant.price),String(variant.stock),String(variant.price*variant.stock)]))];
    }else if(reportType==='Customer Report'){
      rows=[['Record Type','Customer','Email','Phone','Orders','Spending','Status'],...customers.map(customer=>[customer.isSample?'Sample':'Actual',customer.name,customer.email,customer.phone,String(customer.totalOrders),String(customer.totalSpending),customer.isSample?'Sample':customer.isActive?'Active':'Inactive'])];
    }else if(reportType==='Product Performance'){
      rows=[['Product','Units Sold','Sales'],...productsPerformance.map(product=>[product.name,String(product.units),String(product.revenue)])];
    }else{
      rows=[['Record Type','Order ID','Customer','Date','Products','Quantity','Payment','Status','Total'],...periodOrders.map(order=>[order.isSample?'Sample':'Actual',order.id,order.customerName,order.date,order.items.map(item=>`${item.product.name} — ${item.variant.label}`).join('; '),String(order.items.reduce((sum,item)=>sum+item.quantity,0)),order.paymentMethod,order.status,String(order.total)])];
    }
    const csv=rows.map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download=`drymunch-${reportType.toLowerCase().replace(/ /g,'-')}.csv`;link.click();URL.revokeObjectURL(url);
  }

  const chartData=reportType==='Inventory Report'
    ? products.map(product=>({name:product.name,value:product.stock}))
    : reportType==='Product Performance'
      ? productsPerformance.map(product=>({name:product.name,value:product.units}))
      : reportType==='Customer Report'
        ? customers.map(customer=>({name:customer.name||customer.email,value:customer.totalSpending}))
        : monthlySales.map(month=>({name:month.month,value:month.revenue}));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-stone-900 font-display">Reports</h1><p className="text-sm text-stone-500 mt-0.5">Reports include actual records and clearly labeled historical sample records.</p></div><div className="flex gap-2"><button onClick={()=>window.print()} className="border border-stone-200 text-stone-600 font-bold px-4 py-2.5 rounded-xl text-sm">Print / Save PDF</button><button onClick={exportCsv} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm">Export CSV</button></div></div>

      <div className="bg-white rounded-2xl border border-stone-200 p-5"><div className="flex flex-wrap gap-5">
        <div className="flex-1 min-w-56"><label className="block text-xs font-semibold text-stone-500 uppercase mb-2">Report Type</label><div className="flex flex-wrap gap-2">{REPORT_TYPES.map(type=><button key={type} onClick={()=>setReportType(type)} className={`px-3 py-2 rounded-xl text-xs font-medium ${reportType===type?'bg-amber-500 text-white':'bg-stone-100 text-stone-600'}`}>{type}</button>)}</div></div>
        <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-2">Date Range</label><div className="flex flex-wrap gap-2">{DATE_FILTERS.map(filter=><button key={filter} onClick={()=>setDateFilter(filter)} className={`px-3 py-2 rounded-xl text-xs font-medium ${dateFilter===filter?'bg-stone-900 text-white':'bg-stone-100 text-stone-600'}`}>{filter}</button>)}</div>{dateFilter==='Custom Date'&&<div className="flex items-center gap-2 mt-3"><input type="date" value={customFrom} max={customTo} onChange={event=>setCustomFrom(event.target.value)} className="border border-stone-200 rounded-lg px-3 py-1.5 text-xs" /><span className="text-xs text-stone-400">to</span><input type="date" value={customTo} min={customFrom} max={today} onChange={event=>setCustomTo(event.target.value)} className="border border-stone-200 rounded-lg px-3 py-1.5 text-xs" /></div>}</div>
      </div></div>

      <div className="bg-gradient-to-r from-amber-600 to-orange-500 rounded-2xl p-5 text-white"><p className="text-amber-100 text-xs uppercase tracking-widest mb-1">Drymunch</p><h2 className="text-xl font-bold">{reportType}</h2><p className="text-amber-100 text-sm">Period: {dateFilter==='Custom Date'?`${customFrom} to ${customTo}`:dateFilter} · Generated: {new Date().toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Manila'})}</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{kpis.map(kpi=><div key={kpi.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{kpi.label}</p><p className="text-2xl font-bold text-amber-600 mt-1">{kpi.value}</p></div>)}</div>

      <div className="bg-white rounded-2xl border border-stone-200 p-5"><h3 className="font-bold text-stone-800 mb-1">{reportType==='Inventory Report'?'Current Stock by Product':reportType==='Customer Report'?'Spending by Customer':reportType==='Product Performance'?'Units Sold by Product':'Completed Sales by Month'}</h3><p className="text-xs text-stone-400 mb-4">Historical sample records are included in sales, customer, and product reports. Inventory figures remain actual only.</p>
        {chartData.length===0?<p className="text-center py-16 text-sm text-stone-400">There is no data for this report yet.</p>:<ResponsiveContainer width="100%" height={260}><BarChart data={chartData} margin={{top:5,right:10,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4"/><XAxis dataKey="name" tick={{fontSize:10,fill:'#78716C'}}/><YAxis tick={{fontSize:11,fill:'#78716C'}}/><Tooltip/><Bar dataKey="value" fill="#F59E0B" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden"><div className="px-5 py-4 border-b border-stone-100"><h3 className="font-bold text-stone-800">Detailed Report Data</h3></div><div className="overflow-x-auto">
        {reportType==='Inventory Report'?<table className="w-full text-sm"><thead className="bg-stone-50"><tr>{['Product','Option','Price','Stock','Value'].map(label=><th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-stone-100">{products.flatMap(product=>product.variants.map(variant=><tr key={variant.id}><td className="px-5 py-3">{product.name}</td><td className="px-5 py-3">{variant.label}</td><td className="px-5 py-3">₱{variant.price.toFixed(2)}</td><td className="px-5 py-3">{variant.stock}</td><td className="px-5 py-3">₱{(variant.price*variant.stock).toFixed(2)}</td></tr>))}</tbody></table>
        :reportType==='Customer Report'?<table className="w-full text-sm"><thead className="bg-stone-50"><tr>{['Type','Customer','Email','Phone','Orders','Spending','Status'].map(label=><th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-stone-100">{customers.map(customer=><tr key={customer.id}><td className="px-5 py-3">{customer.isSample?<span className="text-xs font-bold text-violet-700">Sample</span>:'Actual'}</td><td className="px-5 py-3">{customer.name}</td><td className="px-5 py-3">{customer.email}</td><td className="px-5 py-3">{customer.phone}</td><td className="px-5 py-3">{customer.totalOrders}</td><td className="px-5 py-3">₱{customer.totalSpending.toFixed(2)}</td><td className="px-5 py-3">{customer.isActive?'Active':'Inactive'}</td></tr>)}</tbody></table>
        :reportType==='Product Performance'?<table className="w-full text-sm"><thead className="bg-stone-50"><tr>{['Product','Units Sold','Sales'].map(label=><th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-stone-100">{productsPerformance.map(product=><tr key={product.name}><td className="px-5 py-3">{product.name}</td><td className="px-5 py-3">{product.units}</td><td className="px-5 py-3">₱{product.revenue.toFixed(2)}</td></tr>)}</tbody></table>
        :<table className="w-full text-sm"><thead className="bg-stone-50"><tr>{['Type','Order ID','Customer','Date','Items','Payment','Status','Total'].map(label=><th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead><tbody className="divide-y divide-stone-100">{periodOrders.map(order=><tr key={order.databaseId}><td className="px-5 py-3 text-xs font-bold">{order.isSample?<span className="text-violet-700">Sample</span>:'Actual'}</td><td className="px-5 py-3 text-amber-700 font-mono">{order.id}</td><td className="px-5 py-3">{order.customerName}</td><td className="px-5 py-3">{order.date}</td><td className="px-5 py-3">{order.items.map(item=>`${item.product.name} · ${item.variant.label} × ${item.quantity}`).join(', ')}</td><td className="px-5 py-3">{order.paymentMethod}</td><td className="px-5 py-3">{order.status}</td><td className="px-5 py-3">₱{order.total.toFixed(2)}</td></tr>)}</tbody></table>}
      </div></div>
    </div>
  );
}
