import React, { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { api } from '../data';
import { Order, OrderStatus, MenuItem } from '../types';
import { AuthContext } from '../App';


const statusConfig: Record<OrderStatus, { color: string; next?: OrderStatus, nextLabel?: string }> = {
    [OrderStatus.Placed]: { color: 'bg-sky-500', next: OrderStatus.Preparing, nextLabel: 'Start Preparing' },
    [OrderStatus.Preparing]: { color: 'bg-amber-500', next: OrderStatus.Ready, nextLabel: 'Mark as Ready' },
    [OrderStatus.Ready]: { color: 'bg-emerald-500', next: OrderStatus.Served, nextLabel: 'Mark as Served' },
    [OrderStatus.Served]: { color: 'bg-slate-500' },
    [OrderStatus.Canceled]: { color: 'bg-rose-500' },
};

const OrderCard: React.FC<{ order: Order; menuItems: MenuItem[]; onStatusChange: (id: string, status: OrderStatus) => void; isUpdating: boolean }> = ({ order, menuItems, onStatusChange, isUpdating }) => {
    const orderItemsDetails = useMemo(() => {
        return order.items.map(item => {
            const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
            return { ...item, name: menuItem?.name || 'Unknown Item' };
        });
    }, [order.items, menuItems]);

    const handleNextStatus = () => {
        const nextStatus = statusConfig[order.status].next;
        if (nextStatus) {
            onStatusChange(order.id, nextStatus);
        }
    };
    
    const handleCancel = () => {
        onStatusChange(order.id, OrderStatus.Canceled);
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 flex flex-col justify-between h-full">
            <div>
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h4 className="font-bold text-lg text-slate-800 dark:text-white">Table {order.tableId.split('-')[1]}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">ID: {order.id.slice(0, 8)}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${statusConfig[order.status].color}`}>{order.status}</span>
                </div>
                <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1 my-3">
                    {orderItemsDetails.map((item, index) => (
                        <li key={index}>
                            <span className="font-semibold">{item.quantity}x</span> {item.name}
                        </li>
                    ))}
                </ul>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-400 dark:text-slate-500 text-right">
                    {new Date(order.createdAt).toLocaleTimeString()}
                </p>
                {order.status !== OrderStatus.Served && order.status !== OrderStatus.Canceled && (
                    <div className="mt-2 space-y-2">
                        {statusConfig[order.status].next && (
                             <button
                                onClick={handleNextStatus}
                                disabled={isUpdating}
                                className="w-full px-3 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50"
                            >
                                {statusConfig[order.status].nextLabel}
                            </button>
                        )}
                        <button
                             onClick={handleCancel}
                             disabled={isUpdating}
                            className="w-full px-3 py-2 text-sm font-medium text-rose-700 bg-rose-100 rounded-md hover:bg-rose-200 disabled:opacity-50"
                        >
                            Cancel Order
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export const StaffView: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const { user } = useContext(AuthContext);

    const fetchOrdersAndMenu = useCallback(async () => {
        try {
            const [ordersData, menuData] = await Promise.all([api.getOrders(), api.getMenu()]);
            setOrders(ordersData);
            setMenuItems(menuData.items);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrdersAndMenu();
        const interval = setInterval(fetchOrdersAndMenu, 5000); // Poll for new orders every 5 seconds
        return () => clearInterval(interval);
    }, [fetchOrdersAndMenu]);
    
    const handleStatusChange = async (orderId: string, status: OrderStatus) => {
        if (!user) return;
        setIsUpdating(true);
        try {
            await api.updateOrderStatus(orderId, status, user.id);
            fetchOrdersAndMenu(); // Re-fetch to get the latest state
        } catch (error) {
            console.error("Failed to update order status", error);
        } finally {
            setIsUpdating(false);
        }
    };

    const ordersByStatus = useMemo(() => {
        const grouped: Record<string, Order[]> = {
            [OrderStatus.Placed]: [],
            [OrderStatus.Preparing]: [],
            [OrderStatus.Ready]: [],
            [OrderStatus.Served]: [],
        };
        orders.forEach(order => {
            if (grouped[order.status] && order.status !== OrderStatus.Canceled) {
                grouped[order.status].push(order);
            }
        });
        return grouped;
    }, [orders]);

    if (isLoading) return <div className="text-center p-10">Loading orders...</div>;

    return (
        <div className="h-[calc(100vh-4rem)] bg-slate-100 dark:bg-slate-900 overflow-x-auto">
            <div className="flex h-full p-4 space-x-4">
                {Object.entries(ordersByStatus).map(([status, statusOrdersValue]) => {
                    const statusOrders = statusOrdersValue as Order[];
                    return (
                        <div key={status} className="flex-shrink-0 w-80 bg-slate-200 dark:bg-slate-700 rounded-lg">
                            <div className="p-4 h-full flex flex-col">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">{status} ({statusOrders.length})</h3>
                                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                                    {statusOrders.map(order => (
                                        <OrderCard 
                                            key={order.id} 
                                            order={order} 
                                            menuItems={menuItems}
                                            onStatusChange={handleStatusChange}
                                            isUpdating={isUpdating}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};