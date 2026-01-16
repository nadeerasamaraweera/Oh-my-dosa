
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Utensils, 
  BookOpen, 
  BarChart3, 
  History, 
  Plus, 
  Trash2, 
  Send, 
  Table, 
  Users, 
  ChevronRight,
  Eye,
  EyeOff,
  Edit2,
  Check,
  X,
  CreditCard,
  Save,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShoppingBag
} from 'lucide-react';
import { MenuItem, Order, ViewState, Customer, OrderItem, DraftOrder } from './types';
import { INITIAL_MENU, CURRENCY } from './constants';

const TABLES = Array.from({ length: 10 }, (_, i) => `Table ${i + 1}`);

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('pos');
  const [menu, setMenu] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('food-shop-menu');
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('food-shop-orders');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [draft, setDraft] = useState<DraftOrder>(() => {
    const saved = localStorage.getItem('food-shop-draft');
    return saved ? JSON.parse(saved) : {
      customer: { name: '', contact: '', whatsapp: '' },
      tableNo: '',
      persons: '1',
      items: [],
      paidAmount: '',
      orderType: 'Dine In'
    };
  });

  const [isAdminVisible, setIsAdminVisible] = useState(false);

  useEffect(() => localStorage.setItem('food-shop-menu', JSON.stringify(menu)), [menu]);
  useEffect(() => localStorage.setItem('food-shop-orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('food-shop-draft', JSON.stringify(draft)), [draft]);

  const addMenuItem = (name: string, price: number) => {
    setMenu([...menu, { id: Date.now().toString(), name, price }]);
  };

  const updateMenuItem = (id: string, name: string, price: number) => {
    setMenu(menu.map(item => item.id === id ? { ...item, name, price } : item));
  };

  const deleteMenuItem = (id: string) => {
    setMenu(menu.filter(item => item.id !== id));
  };

  const saveOrder = (order: Order) => {
    setOrders(prev => {
      const exists = prev.find(o => o.id === order.id);
      if (exists) {
        return prev.map(o => o.id === order.id ? order : o);
      }
      return [order, ...prev];
    });
    clearDraft();
    setView('history');
  };

  const clearDraft = () => {
    setDraft({
      customer: { name: '', contact: '', whatsapp: '' },
      tableNo: '',
      persons: '1',
      items: [],
      paidAmount: '',
      orderType: 'Dine In'
    });
  };

  const handleEditFromHistory = (order: Order) => {
    setDraft({
      editingOrderId: order.id,
      customer: order.customer,
      tableNo: order.tableNo,
      persons: order.persons.toString(),
      items: order.items,
      paidAmount: order.total.toString(),
      orderType: order.orderType
    });
    setView('pos');
  };

  const activeTables = useMemo(() => {
    return orders.filter(o => o.status === 'active').map(o => o.tableNo);
  }, [orders]);

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden select-none">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center z-20 shadow-sm shrink-0 pt-[env(safe-area-inset-top,16px)]">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-100 rounded-lg">
            <Utensils className="text-emerald-600 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 leading-none">Oh My Dosa!</h1>
            <span className="text-[10px] text-emerald-600 font-black uppercase tracking-wider">Mobile POS</span>
          </div>
        </div>
        <button 
          onClick={() => setIsAdminVisible(!isAdminVisible)}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-emerald-600 transition-colors bg-slate-50 px-3 py-1.5 rounded-full"
        >
          {isAdminVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto pb-48"> 
          {view === 'pos' && (
            <POSView 
              menu={menu} 
              draft={draft} 
              setDraft={setDraft} 
              onOrderSave={saveOrder} 
              onClear={clearDraft}
              activeTableNames={activeTables}
            />
          )}
          {view === 'menu' && (
            <MenuView 
              menu={menu} 
              onAdd={addMenuItem} 
              onUpdate={updateMenuItem} 
              onDelete={deleteMenuItem} 
            />
          )}
          {view === 'history' && <HistoryView orders={orders} onEdit={handleEditFromHistory} />}
          {view === 'reports' && <ReportsView orders={orders} visible={isAdminVisible} />}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t px-6 py-3 pb-[env(safe-area-inset-bottom,12px)] flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50 shrink-0">
        <NavButton active={view === 'pos'} onClick={() => setView('pos')} icon={<Table size={22}/>} label="Order" />
        <NavButton active={view === 'menu'} onClick={() => setView('menu')} icon={<BookOpen size={22}/>} label="Menu" />
        <NavButton active={view === 'history'} onClick={() => setView('history')} icon={<History size={22}/>} label="History" />
        <NavButton active={view === 'reports'} onClick={() => setView('reports')} icon={<BarChart3 size={22}/>} label="Income" />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${active ? 'text-emerald-600 bg-emerald-50 scale-110' : 'text-slate-400'}`}>
    {icon}
    <span className="text-[10px] font-black uppercase tracking-wider">{label}</span>
  </button>
);

const POSView: React.FC<{ 
  menu: MenuItem[]; 
  draft: DraftOrder; 
  setDraft: React.Dispatch<React.SetStateAction<DraftOrder>>;
  onOrderSave: (order: Order) => void;
  onClear: () => void;
  activeTableNames: string[];
}> = ({ menu, draft, setDraft, onOrderSave, onClear, activeTableNames }) => {
  const cashInputRef = useRef<HTMLInputElement>(null);
  const qtyInputRefs = useRef<Map<string, HTMLInputElement | null>>(new Map());
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (draft.editingOrderId && cashInputRef.current) {
      cashInputRef.current.focus();
      cashInputRef.current.select();
    }
  }, [draft.editingOrderId]);

  useEffect(() => {
    if (lastAddedId) {
      const el = qtyInputRefs.current.get(lastAddedId);
      if (el) {
        el.focus();
        el.select();
      }
      setLastAddedId(null);
    }
  }, [lastAddedId]);
  
  const addToOrder = (item: MenuItem) => {
    setDraft(prev => {
      const existing = prev.items.find(i => i.menuId === item.id);
      let newItems;
      if (existing) {
        newItems = prev.items.map(i => i.menuId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        newItems = [...prev.items, { menuId: item.id, name: item.name, price: item.price, quantity: 1 }];
      }
      return { ...prev, items: newItems };
    });
    setLastAddedId(item.id);
  };

  const updateQuantity = (menuId: string, value: string) => {
    const num = parseInt(value) || 0;
    setDraft(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.menuId === menuId) {
          return { ...item, quantity: Math.max(0, num) };
        }
        return item;
      }).filter(i => i.quantity > 0)
    }));
  };

  const stepQuantity = (menuId: string, delta: number) => {
    setDraft(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.menuId === menuId) {
          return { ...item, quantity: Math.max(0, item.quantity + delta) };
        }
        return item;
      }).filter(i => i.quantity > 0)
    }));
  };

  const total = draft.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const paidNum = parseFloat(draft.paidAmount) || 0;
  const balance = Math.max(0, paidNum - total);

  const handleSubmit = (status: 'active' | 'completed', typeOverride?: 'Take Away' | 'Dine In') => {
    if (!draft.tableNo || draft.items.length === 0 || !draft.customer.name) {
      alert('Please fill customer details and add food items.');
      return;
    }
    if (status === 'completed' && paidNum < total) {
      alert(`Insufficient payment. Total is ${CURRENCY} ${total}`);
      return;
    }
    const order: Order = {
      id: draft.editingOrderId || Date.now().toString(),
      tableNo: draft.tableNo,
      persons: parseInt(draft.persons) || 1,
      customer: draft.customer,
      items: draft.items,
      total,
      paidAmount: status === 'completed' ? paidNum : undefined,
      balance: status === 'completed' ? balance : undefined,
      timestamp: Date.now(),
      status,
      orderType: typeOverride || (status === 'active' ? 'Take Away' : 'Dine In')
    };
    onOrderSave(order);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="space-y-6">
        <section className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Table</h2>
            <button onClick={onClear} className="text-[10px] font-black uppercase text-red-500 bg-red-50 px-3 py-1 rounded-full flex items-center gap-1">
              <RotateCcw size={10} /> Reset
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {TABLES.map(t => {
              const isOccupied = activeTableNames.includes(t) && draft.tableNo !== t;
              const isSelected = draft.tableNo === t;
              return (
                <button
                  key={t}
                  disabled={isOccupied}
                  onClick={() => setDraft({ ...draft, tableNo: t })}
                  className={`py-4 rounded-2xl border text-sm font-black transition-all ${
                    isSelected 
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' 
                      : isOccupied 
                        ? 'bg-red-50 border-red-100 text-red-300' 
                        : 'bg-slate-50 border-slate-100 text-slate-600'
                  }`}
                >
                  {t.split(' ')[1]}
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-black mb-4 flex items-center gap-2 text-slate-800">
            <Users size={18} className="text-emerald-600" />
            Customer Info
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1 block">Name</label>
              <input 
                type="text" 
                placeholder="Ex: Kamal Perera"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold"
                value={draft.customer.name}
                onChange={e => setDraft({...draft, customer: {...draft.customer, name: e.target.value}})}
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1 block">WhatsApp</label>
              <input 
                type="tel" 
                placeholder="771234567"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none transition-all font-bold"
                value={draft.customer.whatsapp}
                onChange={e => setDraft({...draft, customer: {...draft.customer, whatsapp: e.target.value}})}
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1 block">Persons</label>
              <input 
                type="number" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none transition-all font-bold"
                value={draft.persons}
                onChange={e => setDraft({...draft, persons: e.target.value})}
              />
            </div>
          </div>
        </section>

        <section className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-black mb-4 text-slate-800">Menu</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {menu.map(item => (
              <button
                key={item.id}
                onClick={() => addToOrder(item)}
                className="p-3 text-left border border-slate-100 bg-slate-50 rounded-2xl hover:bg-emerald-50 transition-all active:scale-95"
              >
                <div className="font-bold text-slate-800 text-sm leading-tight truncate">{item.name}</div>
                <div className="text-xs font-black text-emerald-600">{CURRENCY} {item.price}</div>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="flex flex-col">
        <section className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
          <h2 className="text-lg font-black mb-4 text-slate-800">Bill Summary</h2>
          <div className="overflow-y-auto mb-6 max-h-[250px] pr-1">
            {draft.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                <Utensils size={32} className="mb-2 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">Cart Empty</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-50">
                  {draft.items.map(item => (
                    <tr key={item.menuId}>
                      <td className="py-3 pr-2 font-black text-slate-700">{item.name}</td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1.5 bg-slate-50 rounded-lg px-2">
                          <button onClick={() => stepQuantity(item.menuId, -1)} className="font-black text-slate-400 p-1">-</button>
                          <input 
                            type="number" 
                            className="w-8 text-center font-black bg-transparent outline-none"
                            value={item.quantity}
                            onChange={e => updateQuantity(item.menuId, e.target.value)}
                          />
                          <button onClick={() => stepQuantity(item.menuId, 1)} className="font-black text-emerald-500 p-1">+</button>
                        </div>
                      </td>
                      <td className="py-3 text-right font-black text-slate-800">
                        {(item.price * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="space-y-4 pt-6 border-t-2 border-dashed border-slate-100">
            <div className="bg-slate-50 rounded-[2rem] p-5 space-y-4 shadow-inner">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Grand Total</span>
                <span className="text-2xl font-black text-slate-900">{CURRENCY} {total.toLocaleString()}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Cash</label>
                  <input 
                    ref={cashInputRef}
                    type="number" 
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl font-black text-lg focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
                    value={draft.paidAmount}
                    onChange={e => setDraft({...draft, paidAmount: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Balance</label>
                  <div className={`w-full px-4 py-3 border rounded-2xl font-black text-lg text-right shadow-sm ${balance > 0 ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
                    {balance.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => handleSubmit('active', 'Take Away')}
                disabled={draft.items.length === 0}
                className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-2 active:scale-95"
              >
                <ShoppingBag size={20} /> Take Away
              </button>
              <button 
                onClick={() => handleSubmit('completed', 'Dine In')}
                disabled={draft.items.length === 0}
                className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-2 shadow-xl shadow-emerald-100 active:scale-95"
              >
                <CheckCircle2 size={20} /> Paid & Settle
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const MenuView: React.FC<{ 
  menu: MenuItem[]; 
  onAdd: (n: string, p: number) => void; 
  onUpdate: (id: string, n: string, p: number) => void;
  onDelete: (id: string) => void;
}> = ({ menu, onAdd, onUpdate, onDelete }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const handleAdd = () => {
    if (!name || !price) return;
    onAdd(name, parseFloat(price));
    setName('');
    setPrice('');
  };

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(item.price.toString());
  };

  const saveEdit = () => {
    if (editingId && editName && editPrice) {
      onUpdate(editingId, editName, parseFloat(editPrice));
      setEditingId(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in duration-300">
      <section className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200">
        <h2 className="text-xl font-black text-slate-800 mb-6">Menu Items</h2>
        <div className="flex flex-col gap-3 mb-10">
          <input type="text" placeholder="Item Name" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-emerald-500" value={name} onChange={e => setName(e.target.value)} />
          <div className="flex gap-2">
            <input type="number" placeholder="Price" className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black focus:ring-2 focus:ring-emerald-500" value={price} onChange={e => setPrice(e.target.value)} />
            <button onClick={handleAdd} className="px-8 py-4 bg-emerald-600 text-white font-black rounded-2xl active:scale-95">Add</button>
          </div>
        </div>
        <div className="grid gap-2">
          {menu.map(item => (
            <div key={item.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-4">
              {editingId === item.id ? (
                <div className="flex-1 flex gap-2">
                  <input type="text" className="flex-1 px-3 py-1 border rounded-lg" value={editName} onChange={e => setEditName(e.target.value)} />
                  <button onClick={saveEdit} className="p-2 bg-emerald-600 text-white rounded-lg"><Check size={18} /></button>
                </div>
              ) : (
                <>
                  <div className="flex-1">
                    <div className="font-black text-slate-800">{item.name}</div>
                    <div className="text-xs font-bold text-emerald-600">{CURRENCY} {item.price}</div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(item)} className="p-2 text-slate-400"><Edit2 size={16}/></button>
                    <button onClick={() => onDelete(item.id)} className="p-2 text-slate-300"><Trash2 size={16}/></button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const HistoryView: React.FC<{ orders: Order[]; onEdit: (o: Order) => void }> = ({ orders, onEdit }) => {
  const sendWhatsApp = (order: Order) => {
    const cleanPhone = order.customer.whatsapp.replace(/\D/g, '');
    const phone = cleanPhone.startsWith('94') ? cleanPhone : '94' + (cleanPhone.startsWith('0') ? cleanPhone.slice(1) : cleanPhone);
    let text = `*Ayubowan! Oh My Dosa!*%0A%0A`;
    text += `Dear *${order.customer.name}*,%0A`;
    text += `*Type: ${order.orderType}*%0A%0A`;
    text += `*--- BILL DETAILS ---*%0A`;
    order.items.forEach(item => {
      text += `• ${item.name} x ${item.quantity} = ${CURRENCY} ${item.price * item.quantity}%0A`;
    });
    text += `---------------------------%0A`;
    text += `*Total: ${CURRENCY} ${order.total.toLocaleString()}*%0A`;
    text += `---------------------------%0A%0A`;
    text += `Visit us again! _Oh My Dosa!_`;
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <h2 className="text-xl font-black text-slate-800">Sales Log</h2>
      <div className="grid gap-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl font-black text-xs ${order.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  TAB {order.tableNo.split(' ')[1]}
                </div>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${order.orderType === 'Take Away' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                  {order.orderType}
                </span>
              </div>
              <div className="font-black text-lg text-slate-800 mb-1">{order.customer.name}</div>
              <div className="text-[10px] text-slate-400 font-black uppercase mb-4">{new Date(order.timestamp).toLocaleString()}</div>
              
              <div className="flex justify-between items-end">
                <div className="text-xl font-black text-slate-900">{CURRENCY} {order.total.toLocaleString()}</div>
                <div className="flex gap-2">
                   <button onClick={() => onEdit(order)} className="p-3 bg-slate-50 text-slate-600 rounded-xl"><Edit2 size={16} /></button>
                   <button onClick={() => sendWhatsApp(order)} className="px-4 py-3 bg-emerald-500 text-white rounded-xl font-black text-xs flex items-center gap-1.5"><Send size={14} /> Send</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ReportsView: React.FC<{ orders: Order[]; visible: boolean }> = ({ orders, visible }) => {
  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const result = { today: 0, month: 0, count: 0 };
    orders.filter(o => o.status === 'completed').forEach(o => {
      if (o.timestamp >= todayStart) { result.today += o.total; result.count++; }
      if (o.timestamp >= monthStart) result.month += o.total;
    });
    return result;
  }, [orders]);

  if (!visible) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-300">
        <EyeOff size={48} className="mb-4 opacity-10" />
        <h3 className="text-sm font-black uppercase tracking-widest">Locked</h3>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-300">
      <h2 className="text-xl font-black text-slate-800">Financials</h2>
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-emerald-600 p-8 rounded-[2.5rem] text-white">
          <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Today</div>
          <div className="text-3xl font-black">{CURRENCY} {stats.today.toLocaleString()}</div>
          <div className="text-[10px] font-bold mt-2 opacity-80">{stats.count} Bills settled</div>
        </div>
        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
          <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Month</div>
          <div className="text-3xl font-black">{CURRENCY} {stats.month.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
};

export default App;
