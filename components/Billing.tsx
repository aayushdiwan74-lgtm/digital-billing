
import React, { useState, useEffect } from 'react';
import { 
  Scan, 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  Share2, 
  Receipt,
  UserPlus,
  PackageSearch,
  Keyboard,
  IndianRupee,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { BillItem, Product, Bill, Customer } from '../types';
import { generateWhatsAppLink } from '../services/whatsappService';
import { storageService } from '../services/storageService';

const Billing: React.FC = () => {
  const user = storageService.getCurrentUser();
  const [cart, setCart] = useState<BillItem[]>([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [isUdhaar, setIsUdhaar] = useState(false);
  const [existingCustomer, setExistingCustomer] = useState<Customer | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualPrice, setManualPrice] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  // Auto-lookup existing customer when phone changes
  useEffect(() => {
    if (user && customerPhone.length === 10) {
      const found = storageService.findCustomerByPhone(user.id, customerPhone);
      if (found) {
        setExistingCustomer(found);
        setCustomerName(found.name);
      } else {
        setExistingCustomer(null);
      }
    } else {
      setExistingCustomer(null);
    }
  }, [customerPhone, user]);

  const addToCart = (product: Product | { id: string, name: string, price: number }) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => 
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName || !manualPrice) return;
    const priceNum = parseFloat(manualPrice);
    if (isNaN(priceNum)) return;
    addToCart({ id: `manual-${Date.now()}`, name: manualName, price: priceNum });
    setManualName(''); setManualPrice('');
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCompleteBill = () => {
    if (!customerPhone || cart.length === 0 || !user) {
      alert("Please enter customer details and add items.");
      return;
    }

    const bill: Bill = {
      id: Math.random().toString(36).substr(2, 9),
      businessId: user.id,
      customerName: customerName || 'Customer',
      customerPhone,
      items: cart,
      totalAmount: total,
      date: new Date().toISOString(),
      status: isUdhaar ? 'UDHAAR' : 'PAID'
    };

    // SAVE & SYNC (This triggers CRM and Udhaar updates)
    storageService.saveBill(user.id, bill);

    // Prepare E-Bill for WhatsApp
    const billData = {
      businessName: user.businessName,
      items: cart,
      customerName: bill.customerName,
      customerPhone,
      total,
      date: bill.date,
      status: bill.status
    };

    const encodedData = btoa(JSON.stringify(billData));
    const baseUrl = window.location.origin + window.location.pathname;
    const eBillUrl = `${baseUrl}#/invoice?data=${encodedData}`;

    const message = `Namaste ${bill.customerName}! \n\nThank you for shopping at *${user.businessName}*. \n\nYour E-Bill for ₹${total} is ready. View here:\n\n🔗 ${eBillUrl}\n\nHave a great day!`;
    
    const waLink = generateWhatsAppLink(customerPhone, message);
    window.open(waLink, '_blank');
    
    // Clear and show success feedback
    setCart([]); setCustomerPhone(''); setCustomerName(''); setIsUdhaar(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Product Selection */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-indigo-100 shadow-sm border-l-8 border-l-indigo-600">
          <div className="flex items-center gap-2 mb-4 text-indigo-700">
            <Keyboard className="w-5 h-5" />
            <h3 className="font-bold text-sm uppercase tracking-wider">Manual Item Entry</h3>
          </div>
          <form onSubmit={handleManualAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input 
              type="text" placeholder="Item Name (e.g. Silk Saree)" 
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-200 outline-none transition-all"
              value={manualName} onChange={e => setManualName(e.target.value)}
            />
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="number" placeholder="Price" 
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-200 outline-none transition-all"
                value={manualPrice} onChange={e => setManualPrice(e.target.value)}
              />
            </div>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-100">
              Add to Bill
            </button>
          </form>
        </div>

        <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center items-center text-slate-400 min-h-[400px]">
            {showSuccess ? (
              <div className="text-center animate-bounce">
                <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto mb-4" />
                <h2 className="text-2xl font-black text-slate-800">Bill Saved!</h2>
                <p className="text-slate-500 mt-2 uppercase tracking-widest font-bold text-xs">Customer Record Updated</p>
              </div>
            ) : (
              <>
                <PackageSearch className="w-16 h-16 mb-4 opacity-10" />
                <p className="font-bold text-slate-300">Add items to start a new bill...</p>
              </>
            )}
        </div>
      </div>

      {/* Cart & Checkout Panel */}
      <div className="space-y-6">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full min-h-[650px] relative">
          <div className="p-8 border-b border-slate-50 bg-slate-50/50">
            <h4 className="font-black text-slate-800 flex items-center gap-2 tracking-tight">
              <Receipt className="w-6 h-6 text-indigo-600" /> 
              Current Ledger
            </h4>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-5">
            {cart.length === 0 ? (
              <div className="text-center py-20 text-slate-300 italic text-sm">No items in cart</div>
            ) : cart.map(item => (
              <div key={item.productId} className="flex items-center justify-between group">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-400">₹{item.price} x {item.quantity}</p>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-1 rounded-xl border border-slate-100">
                  <button onClick={() => {
                    setCart(prev => prev.map(i => i.productId === item.productId ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i));
                  }} className="w-6 h-6 flex items-center justify-center hover:text-indigo-600 transition-colors"><Minus className="w-3 h-3" /></button>
                  <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                  <button onClick={() => {
                    setCart(prev => prev.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i));
                  }} className="w-6 h-6 flex items-center justify-center hover:text-indigo-600 transition-colors"><Plus className="w-3 h-3" /></button>
                </div>
                <button onClick={() => setCart(prev => prev.filter(i => i.productId !== item.productId))} className="text-rose-200 hover:text-rose-500 transition-colors ml-4">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Customer Input Section */}
          <div className="p-8 bg-white border-t border-slate-50 space-y-6 shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.05)]">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                 <span className="bg-slate-100 px-4 py-3 rounded-2xl text-sm font-black text-slate-500 tracking-tighter">+91</span>
                 <input 
                  type="tel" maxLength={10} placeholder="WhatsApp Number"
                  className="flex-1 px-5 py-3 text-sm rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-200 outline-none font-bold"
                  value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                />
              </div>

              <div className="relative">
                <input 
                  type="text" placeholder="Customer Name" 
                  className="w-full px-5 py-3 text-sm rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-200 outline-none font-bold"
                  value={customerName} onChange={e => setCustomerName(e.target.value)}
                />
                {existingCustomer && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter">
                    <CheckCircle className="w-3 h-3" /> Returning
                  </div>
                )}
              </div>
              
              {existingCustomer && existingCustomer.totalUdhaar > 0 && (
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 flex items-center justify-between animate-in slide-in-from-right-2">
                  <div className="flex items-center gap-2 text-amber-700 font-bold text-xs">
                    <AlertCircle className="w-4 h-4" /> Current Udhaar:
                  </div>
                  <span className="font-black text-amber-800">₹{existingCustomer.totalUdhaar}</span>
                </div>
              )}
            </div>

            <label className="flex items-center gap-3 cursor-pointer p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-indigo-50 transition-colors group">
              <input 
                type="checkbox" checked={isUdhaar} onChange={e => setIsUdhaar(e.target.checked)} 
                className="w-5 h-5 rounded-lg text-indigo-600 focus:ring-indigo-500 border-slate-300" 
              />
              <span className="text-xs font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-600">Mark as Pending Udhaar</span>
            </label>

            <div className="flex justify-between items-end">
              <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Grand Total</span>
              <span className="text-4xl font-black text-slate-800 tracking-tighter">₹{total}</span>
            </div>

            <button 
              onClick={handleCompleteBill} 
              disabled={cart.length === 0}
              className="w-full bg-indigo-700 text-white py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-2 shadow-2xl shadow-indigo-200 hover:bg-indigo-800 active:scale-95 disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none transition-all"
            >
              <Share2 className="w-6 h-6" /> Save & Send Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;
