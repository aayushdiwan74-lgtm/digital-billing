
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ReceiptIndianRupee, 
  Users, 
  MessageSquareHeart, 
  Settings,
  Menu,
  X,
  LogOut
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Billing from './components/Billing';
import Udhaar from './components/Udhaar';
import CRM from './components/CRM';
import InvoiceView from './components/InvoiceView';
import Auth from './components/Auth';
import { AppRoute, User } from './types';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(storageService.getCurrentUser());
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isInvoicePage = location.pathname.startsWith(AppRoute.Invoice);

  const navItems = [
    { name: 'Dashboard', path: AppRoute.Dashboard, icon: LayoutDashboard },
    { name: 'New Bill', path: AppRoute.Billing, icon: ReceiptIndianRupee },
    { name: 'Udhaar System', path: AppRoute.Udhaar, icon: Users },
    { name: 'AI Marketing', path: AppRoute.CRM, icon: MessageSquareHeart },
  ];

  const handleLogout = () => {
    storageService.setCurrentUser(null);
    setUser(null);
    navigate(AppRoute.Dashboard);
  };

  // Auth Guard
  if (!user && !isInvoicePage) {
    return <Auth onLogin={setUser} />;
  }

  // Invoice View is public
  if (isInvoicePage) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Routes>
          <Route path={AppRoute.Invoice} element={<InvoiceView />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Header */}
      <header className="md:hidden bg-indigo-700 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-white p-1 rounded">
            <ReceiptIndianRupee className="w-6 h-6 text-indigo-700" />
          </div>
          <span className="font-bold text-lg">Raipur Diary</span>
        </div>
        <button onClick={() => setSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-0 z-40 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 bg-white border-r border-slate-200 w-64
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 hidden md:flex items-center gap-3">
            <div className="bg-indigo-700 p-2 rounded-lg text-white">
              <ReceiptIndianRupee className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 leading-none">Raipur Diary</h1>
              <p className="text-xs text-slate-500 mt-1">v1.0 Pro</p>
            </div>
          </div>

          <div className="px-4 py-2">
             <div className="bg-indigo-50 rounded-xl p-4 mb-6 border border-indigo-100">
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Business</p>
                <p className="text-sm font-bold text-slate-800 truncate">{user?.businessName}</p>
                <p className="text-xs text-slate-500">{user?.ownerName}</p>
             </div>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all
                    ${isActive 
                      ? 'bg-indigo-700 text-white shadow-lg shadow-indigo-200' 
                      : 'text-slate-600 hover:bg-slate-100'}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100 space-y-1">
             <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-100 rounded-xl font-medium">
               <Settings className="w-5 h-5" />
               Settings
             </button>
             <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-rose-600 hover:bg-rose-50 rounded-xl font-medium"
             >
               <LogOut className="w-5 h-5" />
               Logout
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <Routes>
            <Route path={AppRoute.Dashboard} element={<Dashboard />} />
            <Route path={AppRoute.Billing} element={<Billing />} />
            <Route path={AppRoute.Udhaar} element={<Udhaar />} />
            <Route path={AppRoute.CRM} element={<CRM />} />
          </Routes>
        </div>
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-30 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
