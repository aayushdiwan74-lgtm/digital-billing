
export interface User {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  password?: string;
}

export interface Business {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  location: string;
}

export interface Customer {
  id: string;
  businessId: string;
  name: string;
  phone: string;
  totalUdhaar: number;
  lastPurchaseDate: string;
  lastProduct: string;
}

export interface Product {
  id: string;
  businessId: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
}

export interface BillItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Bill {
  id: string;
  businessId: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  items: BillItem[];
  totalAmount: number;
  date: string;
  status: 'PAID' | 'UDHAAR';
}

export enum AppRoute {
  Dashboard = '/',
  Billing = '/billing',
  Udhaar = '/udhaar',
  CRM = '/crm',
  Settings = '/settings',
  Invoice = '/invoice',
  Login = '/login'
}
