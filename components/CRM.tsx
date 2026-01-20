
import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Send, 
  Wand2, 
  RefreshCw,
  Target,
  UserPlus,
  Edit2,
  History,
  X,
  Phone,
  User as UserIcon,
  Receipt,
  ArrowRight
} from 'lucide-react';
import { generatePersonalizedOffer } from '../services/geminiService';
import { generateWhatsAppLink } from '../services/whatsappService';
import { storageService } from '../services/storageService';
import { Customer, Bill } from '../types';

const CRM: React.FC = () => {
  const user = storageService.getCurrentUser();
  const [loading, setLoading] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Record<string, string>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingHistory, setViewingHistory] = useState<Customer | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({ name: '', phone: '' });

  const customers = useMemo(() => user ? storageService.getCustomers(user.id) : [], [user, showAddModal, editingCustomer]);

  const customerBills = useMemo(() => {
    if (!viewingHistory || !user) return [];
    return storageService.getCustomerBills(user.id, viewingHistory.phone);
  }, [viewingHistory, user]);

  const handleGenerate = async (customer: Customer) => {
    if (!user) return;
    setLoading(customer.id);
    const offer = await generatePersonalizedOffer(customer.name, customer.lastProduct || 'items', user.businessName);
    setCampaigns(prev => ({ ...prev, [customer.id]: offer }));
    setLoading(null);
  };

  const handleSend = (customer: Customer) => {
    const msg = campaigns[customer.id];
    if (!msg) return;
    const link = generateWhatsAppLink(customer.phone, msg);
    window.open(link, '_blank');
  };

  const onAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.name || !formData.phone) return;
    storageService.addCustomer(user.id, formData);
    setFormData({ name: '', phone: '' });
    setShowAddModal(false);
  };

  const onEditCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingCustomer) return;
    storageService.updateCustomer(user.id, editingCustomer.id, { 
      name: formData.name, 
      phone: formData.phone 
    });
    setEditingCustomer(null);
    setFormData({ name: '', phone: '' });
  };

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500 pb-10">
      <header className="bg-gradient-to-r from-indigo-700 to-purple-700 p-8 rounded-3xl text-white relative overflow-hidden shadow-xl shadow-indigo-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="relative z-10">
          <div className="flex items-center gap-2 bg-white/20 w-fit px-3 py-1 rounded-full text-xs font-bold mb-4 backdrop-blur-sm">
            <Sparkles className="w-3 h-3" /> AI POWERED
          </div>
          <h2 className="text-3xl font-bold">Customer Relationships</h2>
          <p className="text-indigo-100 mt-2 max-w-lg">Add customers, edit details, and analyze sales history.</p>
        </div>
        <button 
          onClick={() => {
            setFormData({ name: '', phone: '' });
            setShowAddModal(true);
          }}
          className="bg-white text-indigo-700 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-slate-50 transition-all active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          Add Customer
        </button>
      </header>

      {customers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <div key={customer.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center font-bold text-indigo-600">
                    {customer.name[0]}
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => {
                        setEditingCustomer(customer);
                        setFormData({ name: customer.name, phone: customer.phone });
                      }}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setViewingHistory(customer)}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    >
                      <History className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <h4 className="text-xl font-bold text-slate-800 mb-1">{customer.name}</h4>
                <p className="text-sm text-slate-500 mb-6 flex items-center gap-1.5">
                  <Phone className="w-3 h-3 opacity-50" /> {customer.phone}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 uppercase font-black">Last Item</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{customer.lastProduct || 'None'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 uppercase font-black">Udhaar</p>
                    <p className="text-sm font-bold text-rose-600">₹{customer.totalUdhaar}</p>
                  </div>
                </div>

                {campaigns[customer.id] ? (
                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 mb-6 italic text-sm text-slate-700 leading-relaxed relative">
                    "{campaigns[customer.id]}"
                    <button onClick={() => handleGenerate(customer)} className="absolute -top-2 -right-2 bg-white p-1 rounded-full border border-slate-100 shadow-sm text-indigo-600">
                      <RefreshCw className={`w-3 h-3 ${loading === customer.id ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="space-y-2">
                {!campaigns[customer.id] && (
                  <button 
                    onClick={() => handleGenerate(customer)}
                    disabled={loading === customer.id}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-indigo-200 text-indigo-700 rounded-xl font-bold hover:bg-indigo-50 transition-all disabled:opacity-50"
                  >
                    {loading === customer.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    AI Marketing Offer
                  </button>
                )}
                {campaigns[customer.id] && (
                  <button onClick={() => handleSend(customer)} className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-700 text-white rounded-xl font-bold hover:bg-indigo-800 transition-all shadow-lg shadow-indigo-100">
                    <Send className="w-4 h-4" /> Send Offer
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-20 rounded-3xl border border-slate-200 shadow-sm text-center">
          <Target className="w-16 h-16 text-slate-100 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800">No Customers Found</h3>
          <p className="text-slate-500 max-w-sm mx-auto mt-2">Start by adding your first customer manually or by creating a bill.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editingCustomer) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-8 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingCustomer(null); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <form onSubmit={editingCustomer ? onEditCustomer : onAddCustomer} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    autoFocus
                    type="text" placeholder="e.g. Rahul Sahu" 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">WhatsApp Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input 
                    type="tel" placeholder="10 digit number" maxLength={10}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all mt-4">
                {editingCustomer ? 'Update Details' : 'Save Customer'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* History Ledger Modal */}
      {viewingHistory && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-700 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-100">
                  {viewingHistory.name[0]}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800">{viewingHistory.name}</h3>
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Transaction Ledger</p>
                </div>
              </div>
              <button onClick={() => setViewingHistory(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {customerBills.length > 0 ? (
                customerBills.map((bill, idx) => (
                  <div key={idx} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full mt-1.5 ${bill.status === 'UDHAAR' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
                      <div className="w-0.5 flex-1 bg-slate-100 my-1 group-last:bg-transparent"></div>
                    </div>
                    <div className="flex-1 pb-8 group-last:pb-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(bill.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                          <h5 className="font-bold text-slate-800 flex items-center gap-2">
                            {bill.items[0]?.name} {bill.items.length > 1 && <span className="text-xs text-slate-400">+{bill.items.length - 1} more</span>}
                          </h5>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-slate-800">₹{bill.totalAmount}</p>
                          <span className={`text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-full ${bill.status === 'UDHAAR' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {bill.status}
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-2xl p-4 flex flex-wrap gap-2 border border-slate-100/50">
                        {bill.items.map((item, i) => (
                          <span key={i} className="text-[10px] bg-white px-2 py-1 rounded-lg border border-slate-200 font-bold text-slate-500">
                            {item.name} (x{item.quantity})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 flex flex-col items-center">
                  <Receipt className="w-16 h-16 text-slate-100 mb-4" />
                  <p className="text-slate-400 font-bold">No transactions recorded for this customer yet.</p>
                </div>
              )}
            </div>
            <div className="p-8 border-t border-slate-100 bg-slate-50/30">
               <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Active Credit</span>
                  <span className="text-2xl font-black text-rose-600">₹{viewingHistory.totalUdhaar}</span>
               </div>
               <button 
                onClick={() => setViewingHistory(null)}
                className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
               >
                 Close Ledger <ArrowRight className="w-4 h-4" />
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRM;
