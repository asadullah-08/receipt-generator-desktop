import React, { useEffect, useMemo, useState } from 'react';
import { ReceiptText, Plus, Trash2, Printer, Download, Search, Settings, GraduationCap, BriefcaseBusiness, X, CheckCircle2, FileText, ChevronRight } from 'lucide-react';

const money = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(n || 0));
const today = () => new Date().toISOString().slice(0,10);
const blankItem = () => ({ id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: '' });
const newReceipt = type => ({ id: crypto.randomUUID(), number: `RC-${Date.now().toString().slice(-8)}`, type, date: today(), customer: '', phone: '', address: '', paymentMethod: 'Cash', reference: '', notes: '', items: [blankItem()] });

export default function App() {
  const [data, setData] = useState({ receipts: [], settings: { businessName: 'Your Business / School', address: '', phone: '', email: '', footer: 'Thank you for your payment.' } });
  const [ready, setReady] = useState(false);
  const [view, setView] = useState('create');
  const [type, setType] = useState('business');
  const [draft, setDraft] = useState(newReceipt('business'));
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => { (async () => { if (window.desktop) { const saved = await window.desktop.readData(); setData(d => ({...d, ...saved, settings: {...d.settings, ...(saved.settings || {})}})); } setReady(true); })(); }, []);
  useEffect(() => { if (ready && window.desktop) window.desktop.writeData(data); }, [data, ready]);

  const subtotal = useMemo(() => draft.items.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0), [draft.items]);
  const filtered = data.receipts.filter(r => `${r.number} ${r.customer} ${r.type}`.toLowerCase().includes(search.toLowerCase())).sort((a,b) => b.createdAt?.localeCompare(a.createdAt) || b.date.localeCompare(a.date));

  const update = (key, value) => setDraft(d => ({...d, [key]: value}));
  const updateItem = (id, key, value) => update('items', draft.items.map(i => i.id === id ? {...i, [key]: value} : i));
  const startNew = t => { setType(t); setDraft(newReceipt(t)); setEditingId(null); setView('create'); };
  const save = () => {
    if (!draft.customer.trim() || !draft.items.length || draft.items.some(i => !i.description.trim())) { setNotice('Enter the customer/student name and complete each item description.'); return; }
    const record = {...draft, total: subtotal, createdAt: new Date().toISOString()};
    setData(d => ({...d, receipts: editingId ? d.receipts.map(r => r.id === editingId ? record : r) : [record, ...d.receipts]}));
    setNotice(editingId ? 'Receipt updated.' : 'Receipt saved successfully.');
    setEditingId(null); setDraft(newReceipt(type));
  };
  const edit = r => { setDraft({...r, items: r.items.map(i => ({...i}))}); setType(r.type); setEditingId(r.id); setView('create'); };
  const remove = id => { if (confirm('Delete this receipt permanently?')) setData(d => ({...d, receipts: d.receipts.filter(r => r.id !== id)})); };
  const savePdf = async () => { if (window.desktop?.savePdf) { const result = await window.desktop.savePdf(draft.number); if (!result.canceled) setNotice('PDF saved successfully.'); } else window.print(); };
  const print = () => window.print();

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><ReceiptText size={23}/></div><div><b>ReceiptFlow</b><small>RECEIPT GENERATOR</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <button className={view==='create'?'nav active':'nav'} onClick={()=>startNew(type)}><Plus size={18}/> Create receipt</button>
      <button className={view==='history'?'nav active':'nav'} onClick={()=>setView('history')}><FileText size={18}/> Receipt history <span className="count">{data.receipts.length}</span></button>
      <div className="side-label second">RECEIPT TYPE</div>
      <button className={type==='business'?'type-btn chosen':'type-btn'} onClick={()=>{setType('business'); if(view==='create') startNew('business')}}><BriefcaseBusiness size={17}/> Business</button>
      <button className={type==='school'?'type-btn chosen':'type-btn'} onClick={()=>{setType('school'); if(view==='create') startNew('school')}}><GraduationCap size={18}/> School fees</button>
      <div className="sidebar-bottom"><button className="nav" onClick={()=>setSettingsOpen(true)}><Settings size={18}/> Business settings</button><div className="offline"><span/> Saved on this computer</div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">RECEIPT MANAGEMENT</div><h1>{view==='history'?'Receipt history':editingId?'Edit receipt':'Create a receipt'}</h1></div><button className="settings-button" onClick={()=>setSettingsOpen(true)}><Settings size={17}/> Settings</button></header>
      {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
      {view==='history' ? <section className="panel history-panel"><div className="panel-heading"><div><h2>All receipts</h2><p>Find, edit, or remove saved receipts.</p></div><div className="searchbox"><Search size={17}/><input placeholder="Search receipts..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
        {filtered.length ? <div className="table-wrap"><table><thead><tr><th>RECEIPT NO.</th><th>NAME</th><th>TYPE</th><th>DATE</th><th>AMOUNT</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td className="mono">{r.number}</td><td><b>{r.customer}</b></td><td><span className="pill">{r.type==='school'?'School fees':'Business'}</span></td><td>{r.date}</td><td className="amount">{money(r.total)}</td><td><div className="actions"><button onClick={()=>edit(r)}>Edit</button><button className="danger" onClick={()=>remove(r.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div> : <div className="empty"><FileText size={35}/><b>No receipts found</b><span>Create your first receipt to see it here.</span><button className="primary" onClick={()=>startNew(type)}>Create receipt</button></div>}
      </section> : <div className="workspace">
        <section className="panel editor"><div className="panel-heading"><div><h2>Receipt details</h2><p>Fill in the payment information below.</p></div><span className="pill blue">{type==='school'?'SCHOOL FEES':'BUSINESS'}</span></div>
          <div className="form-grid"><label>Receipt number<input value={draft.number} onChange={e=>update('number',e.target.value)}/></label><label>Payment date<input type="date" value={draft.date} onChange={e=>update('date',e.target.value)}/></label>
          <label>{type==='school'?'Student name':'Customer name'}<input placeholder="Enter full name" value={draft.customer} onChange={e=>update('customer',e.target.value)}/></label><label>Phone number<input placeholder="e.g. 080..." value={draft.phone} onChange={e=>update('phone',e.target.value)}/></label>
          <label className="full">Address / Class (optional)<input placeholder={type==='school'?'e.g. SS2 A':'Customer address'} value={draft.address} onChange={e=>update('address',e.target.value)}/></label>
          <label>Payment method<select value={draft.paymentMethod} onChange={e=>update('paymentMethod',e.target.value)}><option>Cash</option><option>Bank Transfer</option><option>POS</option><option>Cheque</option><option>Other</option></select></label><label>Transaction reference<input placeholder="Optional reference" value={draft.reference} onChange={e=>update('reference',e.target.value)}/></label></div>
          <div className="items-head"><div><h3>Payment items</h3><p>Add each fee, product, or service paid for.</p></div><button className="outline small" onClick={()=>update('items',[...draft.items,blankItem()])}><Plus size={15}/> Add item</button></div>
          <div className="item-labels"><span>DESCRIPTION</span><span>QTY</span><span>UNIT PRICE (₦)</span><span>AMOUNT</span><span/></div>
          {draft.items.map((item,index)=><div className="item-row" key={item.id}><input aria-label="Description" placeholder={type==='school'?'e.g. Tuition fee':'e.g. Product or service'} value={item.description} onChange={e=>updateItem(item.id,'description',e.target.value)}/><input aria-label="Quantity" type="number" min="1" value={item.quantity} onChange={e=>updateItem(item.id,'quantity',e.target.value)}/><input aria-label="Unit price" type="number" min="0" placeholder="0.00" value={item.unitPrice} onChange={e=>updateItem(item.id,'unitPrice',e.target.value)}/><strong>{money(Number(item.quantity||0)*Number(item.unitPrice||0))}</strong><button className="icon-button" disabled={draft.items.length===1} onClick={()=>update('items',draft.items.filter(i=>i.id!==item.id))}><Trash2 size={16}/></button></div>)}
          <div className="total-line"><span>Total paid</span><strong>{money(subtotal)}</strong></div>
          <label className="notes-label">Notes (optional)<textarea rows="2" placeholder="Add any extra payment information..." value={draft.notes} onChange={e=>update('notes',e.target.value)}/></label>
          <div className="editor-actions"><button className="primary" onClick={save}><CheckCircle2 size={17}/>{editingId?'Update receipt':'Save receipt'}</button><button className="outline" onClick={print}><Printer size={17}/> Print</button><button className="outline" onClick={savePdf}><Download size={17}/> Save PDF</button></div>
        </section>
        <section className="preview-area"><div className="preview-title"><span>LIVE PREVIEW</span><span className="live-dot"/> Updates as you type</div><ReceiptPreview draft={draft} settings={data.settings}/></section>
      </div>}
    </main>
    {settingsOpen && <div className="modal-backdrop" onClick={()=>setSettingsOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Business / school settings</h2><p>These details appear on every receipt.</p></div><button className="icon-button" onClick={()=>setSettingsOpen(false)}><X/></button></div>
      {Object.entries({
  businessName: 'Business / school name',
  address: 'Address',
  phone: 'Phone number',
  email: 'Email address',
  footer: 'Receipt footer message'
}).map(([key, label]) => (
  <label className="setting-label" key={key}>
    {label}
    <input
      value={data.settings[key] || ''}
      onChange={e => setData(d => ({
        ...d,
        settings: { ...d.settings, [key]: e.target.value }
      }))}
    />
  </label>
))}

<label className="setting-label">
  Upload business / school logo
  <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={e => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        alert('Please choose an image smaller than 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setData(d => ({
          ...d,
          settings: {
            ...d.settings,
            logo: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }}
  />
  {data.settings.logo && (
    <img
      src={data.settings.logo}
      alt="Business logo"
      style={{ width: 80, height: 80, objectFit: 'contain' }}
    />
  )}
</label>
      <button className="primary wide" onClick={()=>setSettingsOpen(false)}>Save settings</button></div></div>}
  </div>;
}

function ReceiptPreview({draft, settings}) {
  const total = draft.items.reduce((s,i)=>s+Number(i.quantity||0)*Number(i.unitPrice||0),0);
  return <div className="receipt-paper" id="receipt-paper"><div className="receipt-top"><div className="receipt-logo">
  {settings.logo
    ? <img src={settings.logo} alt="Logo" />
    : <ReceiptText size={24} />
  }
</div><div><h2>{settings.businessName||'Your Business / School'}</h2><p>{settings.address}</p><p>{settings.phone}{settings.email?' · '+settings.email:''}</p></div></div>
    <div className="receipt-banner"><b>PAYMENT RECEIPT</b><span>{draft.type==='school'?'SCHOOL FEES':'OFFICIAL RECEIPT'}</span></div>
    <div className="receipt-meta"><div><small>RECEIPT NUMBER</small><b>{draft.number||'—'}</b></div><div><small>DATE</small><b>{draft.date||'—'}</b></div></div>
    <div className="bill-to"><small>RECEIVED FROM</small><h3>{draft.customer||'Customer / Student name'}</h3><p>{draft.phone}{draft.address?' · '+draft.address:''}</p></div>
    <table className="receipt-table"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>{draft.items.map(i=><tr key={i.id}><td>{i.description||'Payment description'}</td><td>{i.quantity||0}</td><td>{money(i.unitPrice)}</td><td>{money(Number(i.quantity||0)*Number(i.unitPrice||0))}</td></tr>)}</tbody></table>
    <div className="receipt-total"><span>TOTAL PAID</span><b>{money(total)}</b></div>
    <div className="receipt-payment"><div><small>PAYMENT METHOD</small><b>{draft.paymentMethod}</b></div>{draft.reference&&<div><small>REFERENCE</small><b>{draft.reference}</b></div>}</div>
    {draft.notes&&<div className="receipt-notes"><small>NOTES</small><p>{draft.notes}</p></div>}
    <div className="signature"><span>Authorized signature</span><span>Received by</span></div><div className="receipt-footer">{settings.footer||'Thank you.'}</div>
  </div>;
}