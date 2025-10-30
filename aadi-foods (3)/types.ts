export enum Role {
  Customer = 'customer',
  Staff = 'staff',
  Admin = 'admin',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  password?: string; // Hashed password for storage
  salary?: number; // For staff
}

export interface Table {
  id: string;
  number: number;
  qrSlug: string;
}

export interface MenuCategory {
  id: string;
  name:string;
  displayOrder: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  availability: boolean;
  tags: string[];
}

export enum OrderStatus {
  Placed = 'Placed',
  Preparing = 'Preparing',
  Ready = 'Ready',
  Served = 'Served',
  Canceled = 'Canceled',
}

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  note?: string;
}

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  createdAt: Date;
  staffId?: string; // Track which staff member handled the order
}