import { MenuCategory, MenuItem, Order, OrderItem, OrderStatus, Table, User, Role } from './types';

// MOCK DATABASE
let users: User[] = [
  { id: 'user-1', name: 'Aadi Admin', email: 'admin@123.com', role: Role.Admin, password: 'admin123' },
  { id: 'user-2', name: 'Raj Staff', email: 'staff@example.com', role: Role.Staff, password: 'staff123', salary: 50000 },
];

let customers: User[] = [
    { id: 'cust-1', name: 'Priya Patel', email: 'priya@example.com', role: Role.Customer, password: 'password123' }
];

let tables: Table[] = [
  { id: 'table-1', number: 1, qrSlug: 'table-1-slug' },
  { id: 'table-2', number: 2, qrSlug: 'table-2-slug' },
  { id: 'table-3', number: 3, qrSlug: 'table-3-slug' },
  { id: 'table-4', number: 4, qrSlug: 'table-4-slug' },
  { id: 'table-5', number: 5, qrSlug: 'table-5-slug' },
];

let menuCategories: MenuCategory[] = [
  { id: 'cat-1', name: 'Starters', displayOrder: 1 },
  { id: 'cat-2', name: 'Main Course', displayOrder: 2 },
  { id: 'cat-3', name: 'Breads', displayOrder: 3 },
  { id: 'cat-4', name: 'Desserts', displayOrder: 4 },
  { id: 'cat-5', name: 'Beverages', displayOrder: 5 },
];

let menuItems: MenuItem[] = [
  { id: 'item-1', name: 'Paneer Tikka', description: 'Cubes of paneer marinated in spices and grilled in a tandoor.', price: 250, categoryId: 'cat-1', imageUrl: 'https://static.toiimg.com/thumb/53476474.cms?width=1200&height=900', availability: true, tags: ['vegetarian', 'starter', 'spicy'] },
  { id: 'item-2', name: 'Vegetable Samosa', description: 'Crispy pastry filled with spiced potatoes and peas.', price: 120, categoryId: 'cat-1', imageUrl: 'https://static.toiimg.com/thumb/61050397.cms?width=1200&height=900', availability: true, tags: ['vegetarian', 'snack'] },
  { id: 'item-3', name: 'Dal Makhani', description: 'Creamy black lentils slow-cooked with butter and spices.', price: 350, categoryId: 'cat-2', imageUrl: 'https://www.cookwithmanali.com/wp-content/uploads/2015/01/Restaurant-Style-Dal-Makhani-500x500.jpg', availability: true, tags: ['main', 'creamy'] },
  { id: 'item-4', name: 'Palak Paneer', description: 'Soft paneer cubes in a smooth spinach gravy.', price: 375, categoryId: 'cat-2', imageUrl: 'https://www.cookwithmanali.com/wp-content/uploads/2014/11/Palak-Paneer-500x500.jpg', availability: true, tags: ['main', 'healthy'] },
  { id: 'item-5', name: 'Chole Bhature', description: 'Spicy chickpea curry served with fluffy fried bread.', price: 300, categoryId: 'cat-2', imageUrl: 'https://www.vegrecipesofindia.com/wp-content/uploads/2021/01/chole-bhature-recipe-1.jpg', availability: false, tags: ['main', 'punjabi'] },
  { id: 'item-6', name: 'Garlic Naan', description: 'Soft flatbread with garlic and butter.', price: 75, categoryId: 'cat-3', imageUrl: 'https://www.cookwithmanali.com/wp-content/uploads/2014/06/Garlic-Naan-500x500.jpg', availability: true, tags: ['bread'] },
  { id: 'item-7', name: 'Tandoori Roti', description: 'Whole wheat bread cooked in a clay oven.', price: 50, categoryId: 'cat-3', imageUrl: 'https://www.vegrecipesofindia.com/wp-content/uploads/2017/12/tandoori-roti-recipe-1.jpg', availability: true, tags: ['bread', 'healthy'] },
  { id: 'item-8', name: 'Gulab Jamun', description: 'Soft, spongy balls made of milk solids, soaked in sugar syrup.', price: 150, categoryId: 'cat-4', imageUrl: 'https://www.cookwithmanali.com/wp-content/uploads/2013/08/Gulab-Jamun-500x500.jpg', availability: true, tags: ['dessert', 'sweet'] },
  { id: 'item-9', name: 'Masala Chai', description: 'Traditional Indian spiced tea.', price: 80, categoryId: 'cat-5', imageUrl: 'https://www.teaforturmeric.com/wp-content/uploads/2021/11/Masala-Chai-Tea-Recipe-Card.jpg', availability: true, tags: ['drink', 'hot'] },
  { id: 'item-10', name: 'Mango Lassi', description: 'Yogurt-based mango milkshake.', price: 120, categoryId: 'cat-5', imageUrl: 'https://www.cookwithmanali.com/wp-content/uploads/2017/05/Best-Mango-Lassi-500x500.jpg', availability: true, tags: ['drink', 'cold'] },
];

let orders: Order[] = [];


const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

// SIMULATED API
export const api = {
  login: async (credentials: { email: string; pass: string; }): Promise<User> => {
    await simulateDelay(300);
    const allUsers = [...users, ...customers];
    const user = allUsers.find(u => u.email.toLowerCase() === credentials.email.toLowerCase());
    if (user && user.password === credentials.pass) {
        // In a real app, never return the password
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as User;
    }
    throw new Error('Invalid credentials');
  },
  
  registerCustomer: async(data: {name: string, email: string, pass: string}): Promise<User> => {
    await simulateDelay(400);
    if (customers.some(c => c.email.toLowerCase() === data.email.toLowerCase())) {
        throw new Error("An account with this email already exists.");
    }
    const newCustomer: User = {
        id: `cust-${Date.now()}`,
        name: data.name,
        email: data.email,
        role: Role.Customer,
        password: data.pass, // In real app, hash this
    };
    customers.push(newCustomer);
    const { password, ...userWithoutPassword } = newCustomer;
    return userWithoutPassword as User;
  },

  getTableBySlug: async (slug: string): Promise<Table | undefined> => {
    await simulateDelay(200);
    return tables.find(t => t.qrSlug === slug);
  },

  getMenu: async (): Promise<{ items: MenuItem[], categories: MenuCategory[] }> => {
    await simulateDelay(400);
    return { items: [...menuItems], categories: [...menuCategories].sort((a,b) => a.displayOrder - b.displayOrder) };
  },
  
  placeOrder: async (tableId: string, items: OrderItem[]): Promise<Order> => {
    await simulateDelay(500);
    const total = items.reduce((sum, item) => {
      const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
      return sum + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);

    const newOrder: Order = {
      id: `order-${orders.length + 1}-${Date.now()}`,
      tableId,
      items,
      status: OrderStatus.Placed,
      total,
      createdAt: new Date(),
    };
    orders.push(newOrder);
    return newOrder;
  },

  getOrders: async (): Promise<Order[]> => {
    await simulateDelay(300);
    return [...orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },
  
  updateOrderStatus: async (orderId: string, status: OrderStatus, staffId: string): Promise<Order> => {
    await simulateDelay(200);
    const order = orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found');
    order.status = status;
    order.staffId = staffId;
    return { ...order };
  },

  // Admin Functions
  getMenuItems: async (): Promise<MenuItem[]> => {
      await simulateDelay(200);
      return [...menuItems];
  },
  updateMenuItem: async (item: MenuItem): Promise<MenuItem> => {
      await simulateDelay(300);
      const index = menuItems.findIndex(i => i.id === item.id);
      if (index === -1) throw new Error("Item not found");
      menuItems[index] = item;
      return item;
  },
  addMenuItem: async (itemData: Omit<MenuItem, 'id'>): Promise<MenuItem> => {
      await simulateDelay(300);
      const newItem: MenuItem = { ...itemData, id: `item-${Date.now()}`};
      menuItems.push(newItem);
      return newItem;
  },
  deleteMenuItem: async (itemId: string): Promise<void> => {
      await simulateDelay(300);
      menuItems = menuItems.filter(i => i.id !== itemId);
  },
  getTables: async(): Promise<Table[]> => {
      await simulateDelay(200);
      return [...tables];
  },
  getStaff: async(): Promise<User[]> => {
      await simulateDelay(200);
      return [...users.filter(u => u.role === Role.Staff)];
  },
  getCustomers: async(): Promise<User[]> => {
      await simulateDelay(200);
      return [...customers];
  }
};