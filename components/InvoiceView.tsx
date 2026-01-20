
import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Printer, Download, ReceiptIndianRupee, CheckCircle2, AlertCircle } from 'lucide-react';

const InvoiceView: React.FC = () => {
  const location = useLocation();
  
  const billData = useMemo(() => {
    try {
      const params = new URLSearchParams(location.search);
      const data = params.get('data');
      if (!data) return null;
      return JSON.parse(atob(data));
    } catch (e) {
      console.error("Failed to parse bill data", e);
      return null;
    }
  }, [location.search]);

  if (!billData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
        <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
        <h1 className="text-2xl font-bold">Invalid Bill Link</h1>
        <p className="text-slate-500 mt-2">Please ask the shopkeeper for a new link.</p>
      </div>
    );
  }

  const { items, customerName, customerPhone, total, date, status, businessName } = billData;

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-8">
      <div className="bg-white shadow-2xl rounded-3xl overflow-hidden border border-slate-100 flex flex-col">
        {/* Header Section */}
        <div className="bg-indigo-700 p-8 text-white text-center">
          <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            <ReceiptIndianRupee className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-widest">{businessName}</h1>
          <p className="text-indigo-100 text-sm mt-1">Official Digital Invoice</p>
        </div>

        {/* Status Banner */}
        <div className={`py-3 px-6 text-center text-sm font-bold flex items-center justify-center gap-2 ${
          status === 'UDHAAR' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {status === 'UDHAAR' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {status === 'UDHAAR' ? 'PENDING UDHAAR' : 'PAID IN FULL'}
        </div>

        {/* Info Grid */}
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px] tracking-widest mb-1">Bill To</p>
              <p className="font-bold text-slate-800 text-lg">{customerName || 'Walk-in Customer'}</p>
              <p className="text-slate-500">{customerPhone}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400 uppercase font-bold text-[10px] tracking-widest mb-1">Bill Info</p>
              <p className="font-bold text-slate-800">Date: {new Date(date).toLocaleDateString()}</p>
              <p className="text-slate-500">ID: INV-{Math.floor(1000 + Math.random() * 9000)}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border-t border-slate-100 pt-6">
            <table className="w-full">
              <thead>
                <tr className="text-[10px] uppercase text-slate-400 font-black tracking-widest">
                  <th className="text-left pb-4">Item</th>
                  <th className="text-center pb-4">Qty</th>
                  <th className="text-right pb-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((item: any, idx: number) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-4 font-bold text-slate-700">{item.name}</td>
                    <td className="py-4 text-center text-slate-500">x{item.quantity}</td>
                    <td className="py-4 text-right font-bold text-slate-800">₹{item.price * item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div className="bg-slate-50 p-6 rounded-2xl flex justify-between items-center border border-slate-100">
            <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Grand Total</span>
            <span className="text-3xl font-black text-indigo-700">₹{total}</span>
          </div>

          {/* Footer Note */}
          <div className="text-center space-y-2">
            <p className="text-xs text-slate-400 italic">"Thank you for visiting {businessName}. We hope to see you again soon!"</p>
            <div className="flex justify-center gap-4 pt-4 border-t border-slate-100">
               <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors">
                 <Printer className="w-4 h-4" />
                 Print Bill
               </button>
               <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
                 <Download className="w-4 h-4" />
                 Download PDF
               </button>
            </div>
          </div>
        </div>
      </div>
      <p className="text-center mt-8 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Generated by Raipur Digital Diary</p>
    </div>
  );
};

export default InvoiceView;
