
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MessageCircle, 
  Download,
  UsersRound,
  History,
  CheckCircle,
  X,
  ArrowRight,
  Receipt,
  IndianRupee,
  ShieldCheck
} from 'lucide-react';
import { formatIndianNumber, generateWhatsAppLink } from '../services/whatsappService';
import { storageService } from '../services/storageService';
import { Customer, Bill } from '../types';

const Udhaar: React.FC = () => {
  const user = storageService.getCurrentUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingHistory, setViewingHistory] = useState<Customer | null>(null);
  const [settlingCustomer, setSettlingCustomer] = useState<Customer | null>(null);
  const [settleAmount, setSettleAmount] = useState('');

  const customers = useMemo(() => {
    if (!user) return [];
    return storageService.getCustomers(user.id).filter(c => c.totalUdhaar > 0);
  }, [user, settlingCustomer]);

  const handleSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !settlingCustomer || !settleAmount) return;
    
    const amount = parseFloat(settleAmount);
    if (isNaN(amount) || amount <= 0) return;

    storageService.settleUdhaar(user.id, settlingCustomer.phone, amount);
    
    // Send WhatsApp confirmation
    const message = `Namaste ${settlingCustomer.name}! We have received your payment of ₹${amount}. Your remaining udhaar balance at *${user.businessName}* is now ₹${Math.max(0, settlingCustomer.totalUdhaar - amount)}. Thank you for clearing your dues!`;
    const waLink = generateWhatsAppLink(settlingCustomer.phone, message);
    window.open(waLink, '_blank');

    setSettlingCustomer(null);
    setSettleAmount('');
  };

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Udhaar Ledger</h2>
          <p className="text-slate-500 font-medium italic">Recover pending credits for {user?.businessName}</p>
        </div>
        <button className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-50 active:scale-95">
          <Download className="w-4 h-4" /> Export All PDF
        </button>
      </header>

      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" placeholder="Search by name or mobile..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-100 outline-none font-bold text-slate-700 transition-all"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-50 shadow-sm overflow-hidden min-h-[500px]">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-50">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Customer Identity</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Credit Balance</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-indigo-50/30 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-700 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-100">
                          {customer.name[0]}
                        </div>
                        <div>
                          <p className="font-black text-slate-800 leading-none text-base">{customer.name}</p>
                          <p className="text-xs text-slate-400 mt-1.5 font-bold">{formatIndianNumber(customer.phone)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="font-black text-2xl text-rose-600 tracking-tighter">₹{customer.totalUdhaar.toLocaleString()}</span>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Last Activity: {new Date(customer.lastPurchaseDate).toLocaleDateString()}</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center gap-3">
                        <button 
                          onClick={() => setViewingHistory(customer)}
                          className="px-4 py-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all font-bold text-xs flex items-center gap-2"
                        >
                          <History className="w-4 h-4" /> Ledger
                        </button>
                        <button 
                          onClick={() => setSettlingCustomer(customer)}
                          className="px-4 py-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-50"
                        >
                          <ShieldCheck className="w-4 h-4" /> Settle Udhaar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[500px] text-slate-300">
            <UsersRound className="w-20 h-20 mb-4 opacity-10" />
            <p className="font-black text-lg">No pending udhaar found!</p>
            <p className="text-sm mt-1">Excellent business health.</p>
          </div>
        )}
      </div>

      {/* Settle Payment Modal */}
      {settlingCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden p-10 animate-in zoom-in-95 duration-300 border-t-8 border-emerald-500">
            <div className="text-center mb-8">
               <div className="bg-emerald-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                 <IndianRupee className="w-10 h-10 text-emerald-600" />
               </div>
               <h3 className="text-2xl font-black text-slate-800">Clear Udhaar</h3>
               <p className="text-slate-500 mt-2 font-bold">{settlingCustomer.name}</p>
               <p className="text-rose-600 font-black text-lg mt-1">Due: ₹{settlingCustomer.totalUdhaar}</p>
            </div>
            
            <form onSubmit={handleSettle} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Received (₹)</label>
                <input 
                  autoFocus
                  type="number" 
                  placeholder="Enter amount customer paid" 
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-emerald-200 outline-none text-2xl font-black transition-all"
                  value={settleAmount}
                  onChange={e => setSettleAmount(e.target.value)}
                  max={settlingCustomer.totalUdhaar}
                  required
                />
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => setSettlingCustomer(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black">Cancel</button>
                 <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-50">Confirm Pay</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ledger History Modal (Shared Logic) */}
      {viewingHistory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-10">
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                 <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-3xl bg-indigo-700 text-white flex items-center justify-center font-black text-2xl shadow-2xl shadow-indigo-100">
                       {viewingHistory.name[0]}
                    </div>
                    <div>
                       <h3 className="text-2xl font-black text-slate-800 tracking-tight">{viewingHistory.name}</h3>
                       <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Digital Account Statement</p>
                    </div>
                 </div>
                 <button onClick={() => setViewingHistory(null)} className="w-12 h-12 flex items-center justify-center bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-800 transition-all">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-10 space-y-8">
                 {storageService.getCustomerBills(user!.id, viewingHistory.phone).map((bill, idx) => (
                    <div key={idx} className="flex gap-6 group">
                       <div className="flex flex-col items-center">
                          <div className={`w-4 h-4 rounded-full mt-1.5 ${bill.status === 'UDHAAR' ? 'bg-rose-500' : 'bg-emerald-500'} border-4 border-white shadow-sm ring-1 ring-slate-100`}></div>
                          <div className="w-0.5 flex-1 bg-slate-100 my-2 group-last:bg-transparent"></div>
                       </div>
                       <div className="flex-1 pb-10 group-last:pb-0">
                          <div className="flex justify-between items-start mb-4">
                             <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{new Date(bill.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                                <h5 className="font-black text-slate-800 text-lg">{bill.items[0]?.name} {bill.items.length > 1 && <span className="text-slate-400 text-sm font-bold">+{bill.items.length - 1} more</span>}</h5>
                             </div>
                             <div className="text-right">
                                <p className="font-black text-xl text-slate-800 tracking-tighter">₹{bill.totalAmount}</p>
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${bill.status === 'UDHAAR' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                   {bill.status}
                                </span>
                             </div>
                          </div>
                          <div className="bg-slate-50/50 p-5 rounded-[1.5rem] border border-slate-100">
                             {bill.items.map((item, i) => (
                                <div key={i} className="flex justify-between text-xs py-2 border-b last:border-0 border-slate-100/50">
                                   <span className="text-slate-600 font-bold">{item.name} x {item.quantity}</span>
                                   <span className="font-black text-slate-800">₹{item.price * item.quantity}</span>
                                </div>
                             ))}
                          </div>
                       </div>
                    </div>
                 ))}
              </div>

              <div className="p-10 border-t border-slate-50 bg-slate-50/30">
                 <div className="flex justify-between items-center mb-8">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Udhaar Balance</span>
                    <span className="text-4xl font-black text-rose-600 tracking-tighter">₹{viewingHistory.totalUdhaar}</span>
                 </div>
                 <div className="flex gap-4">
                    <button 
                      onClick={() => { setViewingHistory(null); setSettlingCustomer(viewingHistory); }} 
                      className="flex-1 py-5 bg-emerald-600 text-white rounded-3xl font-black shadow-2xl shadow-emerald-50 active:scale-95 transition-all"
                    >
                      Receive Payment
                    </button>
                    <button onClick={() => setViewingHistory(null)} className="px-8 py-5 bg-slate-800 text-white rounded-3xl font-black active:scale-95 transition-all">Close</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Udhaar;
