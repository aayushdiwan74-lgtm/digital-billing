
import React, { useState } from 'react';
import { ReceiptIndianRupee, LogIn, UserPlus, Phone, Lock, Store, User as UserIcon } from 'lucide-react';
import { storageService } from '../services/storageService';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
    businessName: '',
    ownerName: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const users = storageService.getUsers();
      const user = users.find(u => u.phone === formData.phone && u.password === formData.password);
      if (user) {
        storageService.setCurrentUser(user);
        onLogin(user);
      } else {
        setError('Invalid phone number or password');
      }
    } else {
      if (!formData.phone || !formData.password || !formData.businessName) {
        setError('Please fill all required fields');
        return;
      }
      const users = storageService.getUsers();
      if (users.find(u => u.phone === formData.phone)) {
        setError('This phone number is already registered');
        return;
      }

      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        phone: formData.phone,
        password: formData.password,
        businessName: formData.businessName,
        ownerName: formData.ownerName
      };
      storageService.saveUser(newUser);
      storageService.setCurrentUser(newUser);
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden p-8 sm:p-12">
          <div className="text-center mb-10">
            <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ReceiptIndianRupee className="w-8 h-8 text-indigo-700" />
            </div>
            <h1 className="text-3xl font-black text-slate-800">Digital Diary</h1>
            <p className="text-slate-500 mt-2">Manage your Raipur business smartly</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Shop Name (e.g. Sahu Kendra)"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={formData.businessName}
                    onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                  />
                </div>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Owner Name"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={formData.ownerName}
                    onChange={e => setFormData({ ...formData, ownerName: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                placeholder="Password"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            {error && <p className="text-rose-500 text-sm font-bold text-center animate-bounce">{error}</p>}

            <button
              type="submit"
              className="w-full bg-indigo-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-800 transition-all shadow-lg shadow-indigo-100 active:scale-95"
            >
              {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              {isLogin ? 'Login to Shop' : 'Create My Account'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-indigo-600 font-bold hover:underline"
            >
              {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
            </button>
          </div>
        </div>
        <p className="text-center text-white/50 text-xs mt-8 uppercase tracking-widest font-bold">Safe & Secure Raipur Tech</p>
      </div>
    </div>
  );
};

export default Auth;
