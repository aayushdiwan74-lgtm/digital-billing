
import React, { useMemo } from 'react';
import { 
  ArrowUpRight, 
  Clock,
  History,
  Calendar,
  CalendarDays,
  CalendarRange,
  Wallet,
  Users as UsersIcon,
  MessageSquare
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { storageService } from '../services/storageService';

const Dashboard: React.FC = () => {
  const user = storageService.getCurrentUser();
  const bills = useMemo(() => user ? storageService.getBills(user.id) : [], [user]);
  const customers = useMemo(() => user ? storageService.getCustomers(user.id) : [], [user]);

  const salesStats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const todayBills = bills.filter(b => new Date(b.date).toDateString() === todayStr);
    const monthBills = bills.filter(b => {
      const d = new Date(b.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const yearBills = bills.filter(b => new Date(b.date).getFullYear() === currentYear);

    return {
      today: todayBills.reduce((acc, b) => acc + b.totalAmount, 0),
      month: monthBills.reduce((acc, b) => acc + b.totalAmount, 0),
      year: yearBills.reduce((acc, b) => acc + b.totalAmount, 0),
      totalUdhaar: customers.reduce((acc, c) => acc + c.totalUdhaar, 0),
      totalCustomers: customers.length,
      totalMsgs: bills.length
    };
  }, [bills, customers]);

  // Aggregate bills by date for the chart (Last 7 Days)
  const chartData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    });

    return last7Days.map(day => {
      const dayBills = bills.filter(b => 
        new Date(b.date).toLocaleDateString('en-US', { weekday: 'short' }) === day
      );
      return {
        name: day,
        sales: dayBills.reduce((acc, b) => acc + b.totalAmount, 0),
        udhaar: dayBills.filter(b => b.status === 'UDHAAR').reduce((acc, b) => acc + b.totalAmount, 0)
      };
    });
  }, [bills]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Business Overview</h2>
          <p className="text-slate-500 mt-1 font-medium">Monitoring {user?.businessName} performance</p>
        </div>
        <div className="flex gap-2">
           <div className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             Live Updates
           </div>
           <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 shadow-sm">
             <Clock className="w-4 h-4 text-slate-400" />
             {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
           </button>
        </div>
      </header>

      {/* Main Sales Performance Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 rounded-[2rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <CalendarDays className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-black uppercase bg-emerald-500 px-2 py-1 rounded-lg">Today</span>
            </div>
            <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest">Today's Sale</p>
            <h3 className="text-3xl font-black mt-1">₹{salesStats.today.toLocaleString()}</h3>
          </div>
          <CalendarDays className="absolute -bottom-4 -right-4 w-24 h-24 text-white/10 group-hover:scale-110 transition-transform" />
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-purple-50 p-2 rounded-xl">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Monthly</span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">This Month</p>
          <h3 className="text-3xl font-black text-slate-800 mt-1">₹{salesStats.month.toLocaleString()}</h3>
          <Calendar className="absolute -bottom-4 -right-4 w-24 h-24 text-slate-50 group-hover:scale-110 transition-transform" />
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-50 p-2 rounded-xl">
              <CalendarRange className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Yearly</span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">This Year</p>
          <h3 className="text-3xl font-black text-slate-800 mt-1">₹{salesStats.year.toLocaleString()}</h3>
          <CalendarRange className="absolute -bottom-4 -right-4 w-24 h-24 text-slate-50 group-hover:scale-110 transition-transform" />
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-rose-50 p-2 rounded-xl">
              <Wallet className="w-5 h-5 text-rose-600" />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Credit</span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Udhaar</p>
          <h3 className="text-3xl font-black text-rose-600 mt-1">₹{salesStats.totalUdhaar.toLocaleString()}</h3>
          <Wallet className="absolute -bottom-4 -right-4 w-24 h-24 text-slate-50 group-hover:scale-110 transition-transform" />
        </div>
      </div>

      {/* Secondary Stats & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h4 className="font-black text-slate-800 text-lg">Sales Trends</h4>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1 text-left">Revenue vs Udhaar (Last 7 Days)</p>
              </div>
              <div className="flex gap-4 text-[10px] font-black uppercase tracking-tighter">
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Cash</div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span> Udhaar</div>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                  />
                  <Bar dataKey="sales" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={35} />
                  <Bar dataKey="udhaar" fill="#e2e8f0" radius={[6, 6, 0, 0]} barSize={35} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="bg-emerald-50 p-4 rounded-2xl">
                <UsersIcon className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Customers</p>
                <h5 className="text-2xl font-black text-slate-800">{salesStats.totalCustomers}</h5>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="bg-blue-50 p-4 rounded-2xl">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Messages Sent</p>
                <h5 className="text-2xl font-black text-slate-800">{salesStats.totalMsgs}</h5>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Recent Sales */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <h4 className="font-black text-slate-800">Recent Sales</h4>
            <History className="w-5 h-5 text-slate-300" />
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
            {bills.length > 0 ? bills.slice(0, 8).map((bill, idx) => (
              <div key={idx} className="flex items-center justify-between group cursor-pointer border-b border-slate-50 pb-4 last:border-0">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm transition-all shadow-sm ${bill.status === 'UDHAAR' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {bill.customerName?.[0] || 'C'}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-800 truncate max-w-[120px]">{bill.customerName || 'Walk-in'}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{new Date(bill.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-800">₹{bill.totalAmount}</p>
                  <p className={`text-[9px] font-black uppercase tracking-tighter mt-0.5 px-2 py-0.5 rounded-full inline-block ${bill.status === 'UDHAAR' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>{bill.status}</p>
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 py-20">
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                  <History className="w-8 h-8 opacity-20" />
                </div>
                <p className="text-sm font-bold">No sales today yet</p>
                <p className="text-[10px] uppercase mt-1 tracking-widest font-medium">Create your first bill</p>
              </div>
            )}
          </div>
          <div className="pt-6 mt-auto">
             <button className="w-full py-3 bg-slate-50 text-slate-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">
               View All Transactions
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
