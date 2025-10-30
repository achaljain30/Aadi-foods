import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../data';
import { MenuItem, MenuCategory, OrderItem, Table, Order, OrderStatus } from '../types';
import { PlusIcon, MinusIcon, TrashIcon } from './icons';

const MenuItemCard: React.FC<{ item: MenuItem; onAddToCart: (item: MenuItem) => void; }> = ({ item, onAddToCart }) => {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105 ${!item.availability ? 'opacity-50' : ''}`}>
      <img className="w-full h-48 object-cover" src={item.imageUrl} alt={item.name} />
      <div className="p-4">
        <h3 className="text-xl font-semibold text-slate-800 dark:text-white">{item.name}</h3>
        <p className="text-slate-600 dark:text-slate-400 mt-1 h-10">{item.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="text-lg font-bold text-teal-500">₹{item.price.toFixed(2)}</span>
          {item.availability ? (
            <button
              onClick={() => onAddToCart(item)}
              className="px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              Add to Cart
            </button>
          ) : (
            <span className="px-3 py-1 text-xs font-semibold text-rose-800 bg-rose-200 rounded-full">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
};

const CartSidebar: React.FC<{
  cart: OrderItem[];
  menuItems: MenuItem[];
  updateQuantity: (itemId: string, quantity: number) => void;
  placeOrder: () => void;
  isPlacingOrder: boolean;
}> = ({ cart, menuItems, updateQuantity, placeOrder, isPlacingOrder }) => {
  const cartDetails = useMemo(() => cart.map(cartItem => {
    const menuItem = menuItems.find(item => item.id === cartItem.menuItemId);
    return { ...cartItem, ...menuItem };
  }), [cart, menuItems]);

  const totalPrice = useMemo(() => cartDetails.reduce((total, item) => total + (item.price || 0) * item.quantity, 0), [cartDetails]);

  if (cart.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500 dark:text-slate-400">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow p-4 overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4 text-slate-800 dark:text-white">Your Order</h3>
        <ul className="space-y-4">
          {cartDetails.map(item => (
            <li key={item.menuItemId} className="flex items-center space-x-3">
              <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
              <div className="flex-grow">
                <p className="font-semibold text-slate-800 dark:text-white">{item.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-300">₹{item.price?.toFixed(2)}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} className="p-1 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500"><MinusIcon className="h-4 w-4" /></button>
                <span className="w-6 text-center font-semibold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} className="p-1 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500"><PlusIcon className="h-4 w-4" /></button>
                <button onClick={() => updateQuantity(item.menuItemId, 0)} className="p-1 text-rose-500 hover:text-rose-700"><TrashIcon className="h-5 w-5"/></button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold text-slate-800 dark:text-white">Total:</span>
          <span className="text-xl font-bold text-teal-500">₹{totalPrice.toFixed(2)}</span>
        </div>
        <button
          onClick={placeOrder}
          disabled={isPlacingOrder}
          className="w-full py-3 px-4 bg-emerald-600 text-white font-semibold rounded-lg shadow-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50"
        >
          {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export const CustomerView: React.FC = () => {
  const [table, setTable] = useState<Table | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const location = useLocation();
  const tableSlug = location.pathname.split('/')[2];
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [tableData, menuData] = await Promise.all([
          api.getTableBySlug(tableSlug),
          api.getMenu(),
        ]);

        if (!tableData) {
          setError('Invalid table QR code. Please scan a valid one.');
          return;
        }
        setTable(tableData);
        setMenuItems(menuData.items);
        setCategories(menuData.categories);
      } catch (err) {
        setError('Failed to load menu. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [tableSlug]);

  const handleAddToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.menuItemId === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.menuItemId === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      return [...prevCart, { menuItemId: item.id, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prevCart => prevCart.filter(item => item.menuItemId !== itemId));
    } else {
      setCart(prevCart => prevCart.map(item => item.menuItemId === itemId ? { ...item, quantity } : item));
    }
  };

  const handlePlaceOrder = async () => {
    if (!table || cart.length === 0) return;
    setIsPlacingOrder(true);
    try {
      const order = await api.placeOrder(table.id, cart);
      setPlacedOrder(order);
      setCart([]);
    } catch (err) {
      setError('Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) return <div className="text-center p-10">Loading menu...</div>;
  if (error) return <div className="text-center p-10 text-rose-500">{error}</div>;

  if (placedOrder) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h2 className="text-3xl font-bold text-emerald-600 mb-4">Order Placed Successfully!</h2>
        <p className="text-lg text-slate-700 dark:text-slate-300">Your order ID is <span className="font-semibold">{placedOrder.id}</span>.</p>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Current status: <span className="font-bold text-teal-500">{placedOrder.status}</span></p>
        <button onClick={() => setPlacedOrder(null)} className="mt-8 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
            Place Another Order
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Menu for Table {table?.number}</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6">Welcome! Browse our selection and place your order.</p>

        {categories.map(category => (
          <div key={category.id} className="mb-10">
            <h3 className="text-2xl font-semibold text-slate-700 dark:text-slate-200 border-b-2 border-teal-500 pb-2 mb-6">{category.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {menuItems.filter(item => item.categoryId === category.id).map(item => (
                <MenuItemCard key={item.id} item={item} onAddToCart={handleAddToCart} />
              ))}
            </div>
          </div>
        ))}
      </main>
      <aside className="w-full lg:w-96 bg-slate-100 dark:bg-slate-800 shadow-lg lg:h-full lg:overflow-y-auto">
        <CartSidebar cart={cart} menuItems={menuItems} updateQuantity={handleUpdateQuantity} placeOrder={handlePlaceOrder} isPlacingOrder={isPlacingOrder}/>
      </aside>
    </div>
  );
};