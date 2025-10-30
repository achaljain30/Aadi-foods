import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '../data';
import { MenuItem, MenuCategory, Table, Order, User, Role } from '../types';
import { ChartBarIcon, MenuIcon, TableIcon, TrashIcon, PencilIcon, QrCodeIcon, UserCircleIcon, BriefcaseIcon } from './icons';
import { AnalyticsCharts } from './AnalyticsCharts';


// Menu Management Component
const MenuManager: React.FC<{menuItems: MenuItem[], categories: MenuCategory[], refreshData: ()=>void}> = ({ menuItems, categories, refreshData }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

    const handleEdit = (item: MenuItem) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };

    const handleDelete = async (itemId: string) => {
        if(window.confirm('Are you sure you want to delete this item?')){
            await api.deleteMenuItem(itemId);
            refreshData();
        }
    }

    const handleFormSubmit = async (itemData: Omit<MenuItem, 'id'> | MenuItem) => {
        if('id' in itemData){
            await api.updateMenuItem(itemData);
        } else {
            await api.addMenuItem(itemData);
        }
        refreshData();
        setIsModalOpen(false);
        setEditingItem(null);
    }
    
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Menu Items</h2>
                <button onClick={handleAddNew} className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">Add New Item</button>
            </div>
            <div className="bg-white dark:bg-slate-800 shadow rounded-lg overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Available</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {menuItems.map(item => (
                            <tr key={item.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{item.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{categories.find(c => c.id === item.categoryId)?.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">₹{item.price.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.availability ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                        {item.availability ? 'Yes' : 'No'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <button onClick={() => handleEdit(item)} className="text-teal-600 hover:text-teal-900"><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => handleDelete(item.id)} className="text-rose-600 hover:text-rose-900"><TrashIcon className="h-5 w-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isModalOpen && <MenuItemModal item={editingItem} categories={categories} onClose={() => setIsModalOpen(false)} onSubmit={handleFormSubmit} />}
        </div>
    );
};

const MenuItemModal: React.FC<{ item: MenuItem | null; categories: MenuCategory[]; onClose: () => void; onSubmit: (data: any) => void; }> = ({ item, categories, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        name: item?.name || '',
        description: item?.description || '',
        price: item?.price || 0,
        categoryId: item?.categoryId || categories[0]?.id,
        imageUrl: item?.imageUrl || 'https://picsum.photos/400/300',
        availability: item?.availability ?? true,
        tags: item?.tags || []
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
             setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
             setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) : value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(item ? { ...item, ...formData } : formData);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-white mb-4">{item ? 'Edit' : 'Add'} Menu Item</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    </div>
                     <div>
                        <label htmlFor="price" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Price</label>
                        <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} required step="0.01" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    </div>
                     <div>
                        <label htmlFor="categoryId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                        <select name="categoryId" id="categoryId" value={formData.categoryId} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                           {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="imageUrl" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Image URL</label>
                        <input type="text" name="imageUrl" id="imageUrl" value={formData.imageUrl} onChange={handleChange} required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                    </div>
                    <div className="flex items-center">
                        <input id="availability" name="availability" type="checkbox" checked={formData.availability} onChange={handleChange} className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
                        <label htmlFor="availability" className="ml-2 block text-sm text-slate-900 dark:text-slate-300">Available</label>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const TableManager: React.FC<{tables: Table[]}> = ({ tables }) => {
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);
    
    // Definitive, robust URL generation for QR codes.
    const getQrCodeTargetUrl = (slug: string) => {
        // Take the current page's URL and remove any existing hash and everything after it.
        const baseUrl = window.location.href.split('#')[0];
        // Construct the clean, full URL for the customer menu view.
        return `${baseUrl}#/menu/${slug}`;
    };

    const targetUrl = selectedTable ? getQrCodeTargetUrl(selectedTable.qrSlug) : '';
    const qrCodeUrl = selectedTable ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(targetUrl)}` : '';


    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">Manage Tables</h2>
             <div className="bg-white dark:bg-slate-800 shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                     <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Table Number</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">QR Slug</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {tables.map(table => (
                            <tr key={table.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{table.number}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{table.qrSlug}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => setSelectedTable(table)} className="text-teal-600 hover:text-teal-900 flex items-center justify-end w-full">
                                        <QrCodeIcon className="h-5 w-5 mr-1" /> Generate QR
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedTable && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 text-center">
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">QR Code for Table {selectedTable.number}</h3>
                        <div className="my-4 p-4 bg-slate-100 dark:bg-slate-700 inline-block rounded-lg">
                            <img src={qrCodeUrl} alt={`QR Code for Table ${selectedTable.number}`} />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 break-all">URL: {targetUrl}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Scan this to view the menu for this table.</p>
                        <button onClick={() => setSelectedTable(null)} className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const StaffManager: React.FC<{ staff: User[], orders: Order[] }> = ({ staff, orders }) => {
    const staffWork = useMemo(() => {
        const workCount = orders.reduce((acc, order) => {
            if (order.staffId) {
                acc[order.staffId] = (acc[order.staffId] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        return staff.map(s => ({
            ...s,
            ordersHandled: workCount[s.id] || 0,
        }));
    }, [staff, orders]);
    return (
         <div>
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">Manage Staff</h2>
             <div className="bg-white dark:bg-slate-800 shadow rounded-lg overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                     <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Salary</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Orders Handled</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {staffWork.map(s => (
                            <tr key={s.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{s.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{s.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">₹{s.salary?.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{s.ordersHandled}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

const CustomerManager: React.FC<{ customers: User[] }> = ({ customers }) => {
    return (
         <div>
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">Registered Customers</h2>
             <div className="bg-white dark:bg-slate-800 shadow rounded-lg overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                     <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Email</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {customers.map(c => (
                            <tr key={c.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{c.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{c.email}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}


// Main Admin View
export const AdminView: React.FC = () => {
    const [activeTab, setActiveTab] = useState('analytics');
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [categories, setCategories] = useState<MenuCategory[]>([]);
    const [tables, setTables] = useState<Table[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [staff, setStaff] = useState<User[]>([]);
    const [customers, setCustomers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [menuData, tablesData, ordersData, staffData, customersData] = await Promise.all([
                api.getMenu(),
                api.getTables(),
                api.getOrders(),
                api.getStaff(),
                api.getCustomers(),
            ]);
            setMenuItems(menuData.items);
            setCategories(menuData.categories);
            setTables(tablesData);
            setOrders(ordersData);
            setStaff(staffData);
            setCustomers(customersData);
        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const renderContent = () => {
        if(isLoading) return <p>Loading data...</p>;
        switch (activeTab) {
            case 'analytics':
                return <AnalyticsCharts orders={orders} menuItems={menuItems} categories={categories} />;
            case 'menu':
                return <MenuManager menuItems={menuItems} categories={categories} refreshData={fetchData} />;
            case 'tables':
                return <TableManager tables={tables} />;
            case 'staff':
                return <StaffManager staff={staff} orders={orders} />;
            case 'customers':
                return <CustomerManager customers={customers} />;
            default:
                return null;
        }
    };

    const tabs = [
        { id: 'analytics', name: 'Analytics', icon: ChartBarIcon },
        { id: 'menu', name: 'Menu', icon: MenuIcon },
        { id: 'tables', name: 'Tables', icon: TableIcon },
        { id: 'staff', name: 'Staff', icon: BriefcaseIcon },
        { id: 'customers', name: 'Customers', icon: UserCircleIcon },
    ];

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Admin Dashboard</h1>
            <div className="mb-6">
                <div className="border-b border-slate-200 dark:border-slate-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {tabs.map(tab => (
                            <button
                                key={tab.name}
                                onClick={() => setActiveTab(tab.id)}
                                className={`${
                                    activeTab === tab.id
                                        ? 'border-teal-500 text-teal-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:hover:text-slate-300'
                                } group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                <tab.icon className="-ml-0.5 mr-2 h-5 w-5" />
                                <span>{tab.name}</span>
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
            
            <div>{renderContent()}</div>
        </div>
    );
};