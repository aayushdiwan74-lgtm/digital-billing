
import { Bill, Customer, User } from '../types';

const USERS_KEY = 'raipur_diary_users';
const CURRENT_USER_KEY = 'raipur_diary_session';

export const storageService = {
  // Auth Logic
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  
  saveUser: (user: User) => {
    const users = storageService.getUsers();
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  },

  setCurrentUser: (user: User | null) => {
    if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  // Tenant Utility
  getTenantKey: (businessId: string, suffix: string) => `tenant_${businessId}_${suffix}`,

  // Bill Management
  getBills: (businessId: string): Bill[] => {
    return JSON.parse(localStorage.getItem(storageService.getTenantKey(businessId, 'bills')) || '[]');
  },

  getCustomerBills: (businessId: string, phone: string): Bill[] => {
    const bills = storageService.getBills(businessId);
    return bills.filter(b => b.customerPhone === phone);
  },

  saveBill: (businessId: string, bill: Bill) => {
    const bills = storageService.getBills(businessId);
    localStorage.setItem(storageService.getTenantKey(businessId, 'bills'), JSON.stringify([bill, ...bills]));
    
    // Always update the customer record, regardless of status
    // If PAID, amount is 0 (doesn't increase debt). If UDHAAR, it adds to debt.
    const udhaarIncrement = bill.status === 'UDHAAR' ? bill.totalAmount : 0;
    const lastProduct = bill.items.map(i => i.name).join(', ');
    
    storageService.updateCustomerRecord(businessId, bill.customerPhone, bill.customerName, udhaarIncrement, lastProduct);
  },

  // Customer & CRM Management
  getCustomers: (businessId: string): Customer[] => {
    return JSON.parse(localStorage.getItem(storageService.getTenantKey(businessId, 'customers')) || '[]');
  },

  findCustomerByPhone: (businessId: string, phone: string): Customer | undefined => {
    return storageService.getCustomers(businessId).find(c => c.phone === phone);
  },

  addCustomer: (businessId: string, customer: { name: string, phone: string }): Customer => {
    const customers = storageService.getCustomers(businessId);
    const newCustomer: Customer = {
      id: Math.random().toString(36).substr(2, 9),
      businessId,
      name: customer.name,
      phone: customer.phone,
      totalUdhaar: 0,
      lastPurchaseDate: new Date().toISOString(),
      lastProduct: 'None'
    };
    localStorage.setItem(storageService.getTenantKey(businessId, 'customers'), JSON.stringify([...customers, newCustomer]));
    return newCustomer;
  },

  updateCustomer: (businessId: string, customerId: string, updates: Partial<Customer>) => {
    const customers = storageService.getCustomers(businessId);
    const index = customers.findIndex(c => c.id === customerId);
    if (index > -1) {
      customers[index] = { ...customers[index], ...updates };
      localStorage.setItem(storageService.getTenantKey(businessId, 'customers'), JSON.stringify(customers));
    }
  },

  updateCustomerRecord: (businessId: string, phone: string, name: string, udhaarDelta: number, lastProduct: string) => {
    const customers = storageService.getCustomers(businessId);
    const index = customers.findIndex(c => c.phone === phone);
    
    if (index > -1) {
      customers[index].totalUdhaar += udhaarDelta;
      customers[index].lastPurchaseDate = new Date().toISOString();
      if (lastProduct) customers[index].lastProduct = lastProduct;
      // Update name if it was previously "Customer" or blank
      if (name && (!customers[index].name || customers[index].name === 'Customer')) {
        customers[index].name = name;
      }
    } else {
      customers.push({
        id: Math.random().toString(36).substr(2, 9),
        businessId,
        name: name || 'Customer',
        phone,
        totalUdhaar: udhaarDelta,
        lastPurchaseDate: new Date().toISOString(),
        lastProduct: lastProduct || 'Initial Purchase'
      });
    }
    localStorage.setItem(storageService.getTenantKey(businessId, 'customers'), JSON.stringify(customers));
  },

  settleUdhaar: (businessId: string, phone: string, amountPaid: number) => {
    const customers = storageService.getCustomers(businessId);
    const index = customers.findIndex(c => c.phone === phone);
    if (index > -1) {
      customers[index].totalUdhaar = Math.max(0, customers[index].totalUdhaar - amountPaid);
      localStorage.setItem(storageService.getTenantKey(businessId, 'customers'), JSON.stringify(customers));
      
      // Also log a "Settlement" bill record
      const settlementBill: Bill = {
        id: `set-${Math.random().toString(36).substr(2, 5)}`,
        businessId,
        customerName: customers[index].name,
        customerPhone: phone,
        items: [{ productId: 'settle', name: 'Udhaar Settlement', quantity: 1, price: -amountPaid }],
        totalAmount: -amountPaid,
        date: new Date().toISOString(),
        status: 'PAID'
      };
      const bills = storageService.getBills(businessId);
      localStorage.setItem(storageService.getTenantKey(businessId, 'bills'), JSON.stringify([settlementBill, ...bills]));
    }
  }
};
