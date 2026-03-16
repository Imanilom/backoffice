import React, { useEffect, useState, useCallback } from "react";
import axios from '@/lib/axios';
import Datepicker from 'react-tailwindcss-datepicker';
import {
    FaChartBar,
    FaShoppingCart,
    FaPlus,
    FaBoxes,
    FaSearch,
} from "react-icons/fa";
import SalesChart from "./charts/SalesChart";
import TopProductTable from "./table/TopProductTable";
import CardItem from "./cardItem/CardItem";
import FoodChart from "./charts/FoodChart";
import DrinkChart from "./charts/DrinkChart";
import { useSelector } from "react-redux";
import TotalOrder from "./charts/TotalOrder";
import { Link } from "react-router-dom";
import TransactionType from "./table/TransactionType";

const formatRupiah = (amount) => {
    const num = typeof amount === 'number' ? amount : parseFloat(amount);
    if (isNaN(num)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(num);
};

const getTodayRange = () => {
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));
    return { startDate: start, endDate: end };
};

const formatDateForAPI = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const Dashboard = () => {
    const { currentUser } = useSelector((state) => state.user);

    const [dashboardData, setDashboardData] = useState(null);
    const [outlets, setOutlets] = useState([]);
    const [filters, setFilters] = useState({
        date: getTodayRange(),
        outlet: "",
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const superAdmin = currentUser?.role === 'superadmin';
    const admin = currentUser?.role === 'admin';

    const fetchDashboardData = useCallback(async () => {
        if (!filters.date?.startDate || !filters.date?.endDate) return;
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('startDate', formatDateForAPI(filters.date.startDate));
            params.append('endDate', formatDateForAPI(filters.date.endDate));
            if (filters.outlet) params.append('outlet', filters.outlet);

            const response = await axios.get(`/api/report/dashboard?${params.toString()}`);
            if (response.data.success) {
                setDashboardData(response.data.data);
                setError(null);
            }
        } catch (err) {
            console.warn("API unavailable, falling back to mock data:", err);
            setDashboardData(getMockDashboardData());
            setError(null);
        } finally {
            setLoading(false);
        }
    }, [filters.date, filters.outlet]);

    const getMockDashboardData = () => ({
        summary: {
            comparison: {
                sales: { percentage: 15.5, amount: 2500000, isPositive: true },
                orders: { percentage: 8.2, amount: 45, isPositive: true },
            },
            current: { orders: 150, sales: 12500000, avgOrderValue: 83333 },
            previous: { orders: 138, sales: 10800000 }
        },
        charts: {
            hourly: Array.from({ length: 24 }, (_, i) => ({
                hour: `${String(i).padStart(2, '0')}:00`,
                sales: Math.floor(Math.random() * 2000000)
            })),
            salesByCategory: [
                { name: "Coffee", value: 4500000 },
                { name: "Non-Coffee", value: 3200000 },
                { name: "Food", value: 2800000 },
                { name: "Snack", value: 1500000 },
            ],
            orderTypes: [
                { name: "Dine In", value: 85 },
                { name: "Take Away", value: 45 },
                { name: "Online", value: 20 },
            ]
        },
        products: {
            top10: Array.from({ length: 5 }, (_, i) => ({
                name: ["Kopi Susu Gula Aren", "Croissant", "V60", "Matcha Latte", "Fried Rice"][i],
                sold: Math.floor(Math.random() * 100) + 20,
                revenue: Math.floor(Math.random() * 5000000) + 1000000
            })),
            food: [
                { name: "Croissant", value: 120 },
                { name: "Fried Rice", value: 95 },
                { name: "Toast", value: 80 }
            ],
            drinks: [
                { name: "Kopi Susu", value: 250 },
                { name: "Matcha", value: 180 },
                { name: "Americano", value: 150 }
            ]
        }
    });

    const fetchOutlets = useCallback(async () => {
        try {
            const response = await axios.get('/api/outlet');
            const outletsData = Array.isArray(response.data)
                ? response.data
                : (response.data?.data || []);
            setOutlets(outletsData);
        } catch (err) {
            console.error("Error fetching outlets:", err);
            setOutlets([]);
        }
    }, []);

    useEffect(() => { fetchOutlets(); }, [fetchOutlets]);
    useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleDateRangeChange = (value) => {
        if (!value || !value.startDate || !value.endDate) return;
        const adjustedStart = new Date(value.startDate);
        adjustedStart.setHours(0, 0, 0, 0);
        const adjustedEnd = new Date(value.endDate);
        adjustedEnd.setHours(23, 59, 59, 999);
        setFilters(prev => ({ ...prev, date: { startDate: adjustedStart, endDate: adjustedEnd } }));
    };

    const cardsData = dashboardData ? [
        {
            title: "Penjualan",
            icon: <FaShoppingCart size={16} />,
            percentage: dashboardData.summary.comparison.sales.percentage,
            amount: dashboardData.summary.comparison.sales.amount,
            isPositive: dashboardData.summary.comparison.sales.isPositive,
            average: dashboardData.summary.current.orders > 0
                ? formatRupiah(dashboardData.summary.current.avgOrderValue)
                : formatRupiah(0),
            value: formatRupiah(dashboardData.summary.current.sales),
            route: "/admin/transaction-sales",
        },
        {
            title: "Transaksi",
            icon: <FaChartBar size={16} />,
            percentage: dashboardData.summary.comparison.orders.percentage,
            amount: dashboardData.summary.comparison.orders.amount,
            isPositive: dashboardData.summary.comparison.orders.isPositive,
            average: Math.round((dashboardData.summary.current.orders + dashboardData.summary.previous.orders) / 2),
            value: dashboardData.summary.current.orders,
            route: "/admin/daily-sales",
        },
        {
            title: "Laba Kotor",
            icon: <FaChartBar size={16} />,
            percentage: dashboardData.summary.comparison.sales.percentage,
            amount: dashboardData.summary.comparison.sales.amount,
            isPositive: dashboardData.summary.comparison.sales.isPositive,
            average: formatRupiah((dashboardData.summary.current.sales + dashboardData.summary.previous.sales) / 2),
            value: formatRupiah(dashboardData.summary.current.sales),
            route: "/admin/daily-profit",
        },
    ] : [];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#005429]"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-500 text-center">
                    <p className="text-sm font-semibold mb-2">Error</p>
                    <p className="text-xs">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-3 bg-[#005429] text-white text-xs px-3 py-1.5 rounded-lg"
                    >
                        Refresh
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboardData) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-400 text-sm">No data available</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen relative overflow-hidden bg-gray-50/30">
            {/* Reduced background bloat */}
            <div className="absolute top-[-5%] right-[-5%] w-[30%] h-[30%] bg-green-100/10 rounded-full blur-[100px] -z-10"></div>

            <main className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-3">
                {/* Left Section */}
                <div className="lg:col-span-3 space-y-3">
                    {/* Welcome Banner - Compact */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-[#005429] via-[#006b35] to-[#004a24] px-5 py-3 rounded-lg shadow-sm text-white">
                        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-3">
                            <div className="text-center md:text-left">
                                <span className="inline-block px-2 py-0.5 bg-white/10 rounded-full text-[8px] font-bold tracking-widest uppercase mb-1 border border-white/10">
                                    Dashboard Analytics
                                </span>
                                <h2 className="text-base font-bold mb-0.5 tracking-tight">
                                    Selamat Datang, <span className="text-green-300 capitalize">{currentUser?.username || 'User'}</span> 👋
                                </h2>
                                <p className="text-green-50/70 text-[11px] font-medium max-w-md leading-relaxed">
                                    Pantau performa bisnis di <span className="text-white font-semibold">Baraja Coffee</span>.
                                </p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <div className="bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-center min-w-[70px]">
                                    <p className="text-[8px] uppercase font-bold text-green-200/70 mb-0">Status</p>
                                    <div className="flex items-center justify-center gap-1">
                                        <div className="w-1 h-1 bg-emerald-400 rounded-full animate-ping"></div>
                                        <span className="text-[11px] font-bold">Online</span>
                                    </div>
                                </div>
                                <div className="bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-center min-w-[70px]">
                                    <p className="text-[8px] uppercase font-bold text-green-200/70 mb-0">Outlet</p>
                                    <span className="text-[11px] font-bold">{outlets.length} Unit</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="relative z-40 bg-white border border-gray-100 px-4 py-2 rounded-lg shadow-sm flex flex-col md:flex-row gap-3 items-center">
                        <div className="flex-1 w-full">
                            <label className="text-[8px] uppercase font-black text-gray-400 ml-1 mb-0.5 block">Pilih Outlet</label>
                            <select
                                name="outlet"
                                value={filters.outlet}
                                onChange={handleFilterChange}
                                className="w-full text-[11px] font-bold text-gray-700 bg-gray-50/50 border border-gray-200 py-1.5 px-3 rounded-md focus:ring-1 focus:ring-[#005429]/20 focus:border-[#005429] focus:outline-none transition-all cursor-pointer"
                            >
                                <option value="">Semua Outlet</option>
                                {outlets.map((outlet) => (
                                    <option key={outlet._id} value={outlet._id}>{outlet.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex-1 w-full relative">
                            <label className="text-[9px] uppercase font-bold text-gray-400 ml-1 mb-1 block">Rentang Tanggal</label>
                            <div className="relative z-50">
                                <Datepicker
                                    showFooter
                                    showShortcuts
                                    value={filters.date}
                                    onChange={handleDateRangeChange}
                                    displayFormat="DD MMM YYYY"
                                    inputClassName="w-full text-xs font-semibold text-gray-700 bg-white/80 border border-gray-200 py-2 px-3 rounded-lg shadow-sm focus:ring-2 focus:ring-[#005429]/10 focus:border-[#005429] focus:outline-none transition-all cursor-pointer"
                                    popoverDirection="down"
                                    containerClassName="relative"
                                    toggleClassName="absolute right-0 top-0 bottom-0 px-3 text-gray-400 focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {cardsData.map((card, i) => (<CardItem key={i} {...card} />))}
                    </div>

                    {/* Sales Chart */}
                    <div className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                        <SalesChart data={dashboardData.charts.hourly} />
                    </div>

                    {/* Top Products Table */}
                    <div className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
                        <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="font-bold text-xs text-gray-800 tracking-tight">Top Products</h3>
                                <p className="text-[9px] text-gray-400">Berdasarkan volume penjualan terbaik</p>
                            </div>
                            <div className="w-6 h-6 bg-green-50 rounded-full flex items-center justify-center text-green-700 text-[10px]">
                                <FaShoppingCart />
                            </div>
                        </div>
                        <TopProductTable data={dashboardData.products.top10} />
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-3">
                    {(superAdmin || admin) && (
                        <div className="bg-white border border-gray-100 p-4 rounded-lg shadow-sm flex flex-col items-center text-center space-y-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#005429] to-[#00753a] rounded-lg flex items-center justify-center text-white shadow-sm">
                                <FaPlus size={14} />
                            </div>
                            <div>
                                <h3 className="font-bold text-xs text-gray-800">Operational</h3>
                                <p className="text-[9px] text-gray-400 leading-relaxed px-2">Kelola menu dan produk dengan cepat.</p>
                            </div>
                            <Link
                                to="/admin/menu-create"
                                className="w-full flex items-center justify-center gap-2 px-4 py-1.5 bg-[#005429] text-white text-[11px] font-bold rounded-md hover:bg-[#003d1f] transition-all active:scale-95"
                            >
                                <FaPlus size={10} /> Tambah Menu
                            </Link>
                        </div>
                    )}

                    <div className="space-y-3">
                        <div className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                            <TotalOrder data={dashboardData.charts.salesByCategory} />
                        </div>
                        <div className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                            <FoodChart data={dashboardData.products.food} />
                        </div>
                        <div className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                            <DrinkChart data={dashboardData.products.drinks} />
                        </div>
                        <div className="bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                            <TransactionType data={dashboardData.charts.orderTypes} />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;