import { Link } from "react-router-dom";
import { FaArrowUp, FaArrowDown } from "react-icons/fa";

const formatRupiah = (amount) => {
    const num = typeof amount === 'number' ? amount : parseFloat(amount);
    if (isNaN(num)) return 'Rp 0';
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(num);
};

const CardItem = ({ title, icon, percentage, amount, isPositive, value, route }) => {
    return (
        <Link
            to={route}
            className="group relative w-full bg-white/60 backdrop-blur-md border border-white/80 rounded-xl p-4 shadow-sm border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
        >
            {/* Inner Glow Border */}
            <div className="absolute inset-0 border border-white/20 rounded-xl pointer-events-none"></div>

            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                <div className="transform scale-[2] rotate-12 text-green-900">{icon}</div>
            </div>

            <div className="relative z-10 flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                    {/* Icon Section */}
                    <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#005429] to-[#00753a] text-white shadow-md group-hover:rotate-3 transition-all duration-300">
                        {icon}
                    </div>

                    {/* Percentage Pill */}
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight ${isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                        {isPositive ? <FaArrowUp size={8} /> : <FaArrowDown size={8} />}
                        {percentage}%
                    </div>
                </div>

                <div className="space-y-0.5">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5 block">{title}</span>
                    <h2 className="text-xl font-black text-gray-800 tracking-tight group-hover:text-[#005429] transition-colors leading-tight">
                        {value}
                    </h2>
                </div>

                {/* Subtitle with better context */}
                <div className="pt-3 border-t border-gray-100/50 flex flex-col">
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tight mb-0.5">Perbandingan Hari Ini</span>
                    <span className={`text-[11px] font-bold ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
                        {isPositive ? "+" : ""}{title === "Transaksi" ? amount : formatRupiah(amount)}
                        <span className="text-gray-400 font-medium ml-1">vs Kemarin</span>
                    </span>
                </div>
            </div>

            {/* Subtle Shine Effect on Hover */}
            <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[200%] transition-transform duration-700 ease-in-out pointer-events-none"></div>
        </Link>
    );
};

export default CardItem;
