import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Order, MenuItem, MenuCategory } from '../types';

interface AnalyticsChartsProps {
    orders: Order[];
    menuItems: MenuItem[];
    categories: MenuCategory[];
}

const COLORS = ['#14b8a6', '#f43f5e', '#38bdf8', '#f59e0b', '#8b5cf6'];


export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ orders, menuItems, categories }) => {

    const dailyOrdersData = useMemo(() => {
        const countsByDay: { [key: string]: number } = {};
        orders.forEach(order => {
            const day = new Date(order.createdAt).toLocaleDateString();
            countsByDay[day] = (countsByDay[day] || 0) + 1;
        });
        return Object.entries(countsByDay).map(([name, orders]) => ({ name, orders })).slice(-7); // Last 7 days
    }, [orders]);

    const revenuePerCategoryData = useMemo(() => {
        const revenue: { [key: string]: number } = {};
        categories.forEach(cat => revenue[cat.id] = 0);

        orders.forEach(order => {
            order.items.forEach(item => {
                const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
                if (menuItem) {
                    revenue[menuItem.categoryId] += menuItem.price * item.quantity;
                }
            });
        });

        return Object.entries(revenue)
            .map(([catId, total]) => ({
                name: categories.find(c => c.id === catId)?.name || 'Unknown',
                revenue: total,
            }))
            .filter(d => d.revenue > 0);
    }, [orders, menuItems, categories]);

    const topSellingItemsData = useMemo(() => {
        const counts: { [key: string]: number } = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                counts[item.menuItemId] = (counts[item.menuItemId] || 0) + item.quantity;
            });
        });
        return Object.entries(counts)
            .map(([itemId, quantity]) => ({
                name: menuItems.find(mi => mi.id === itemId)?.name || 'Unknown',
                quantity,
            }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);
    }, [orders, menuItems]);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Daily Orders (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyOrdersData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="orders" stroke="#14b8a6" activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
             <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Top 5 Selling Items</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topSellingItemsData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis type="category" dataKey="name" width={120} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="quantity" fill="#38bdf8" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow col-span-1 lg:col-span-2">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Revenue per Category</h3>
                <ResponsiveContainer width="100%" height={400}>
                   <PieChart>
                        <Pie
                            data={revenuePerCategoryData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={150}
                            fill="#8884d8"
                            dataKey="revenue"
                        >
                            {revenuePerCategoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`}/>
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};