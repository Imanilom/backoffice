import { FaBell, FaPoll, FaSearch } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

export default function Header() {
    const { currentUser } = useSelector((state) => state.user);
    return (
        <header className="glass-header flex justify-between items-center px-5 py-2.5 mb-4 rounded-b-xl mx-3 mt-1.5">
            {/* Left side */}
            <div className="flex flex-col">
                <h1 className="text-sm font-bold text-gray-800 tracking-tight">
                    Overview
                </h1>
                <p className="text-[10px] text-gray-400 font-medium">
                    Welcome back, {currentUser?.username || 'User'}
                </p>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
                <button className="relative p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-primary">
                    <FaBell className="text-sm" />
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full border border-white"></span>
                </button>

                <div className="h-6 w-[1px] bg-gray-200"></div>

                <Link to="/profile" className="flex items-center gap-2 hover:bg-gray-50 p-1 pr-2 rounded-full transition-all border border-transparent hover:border-gray-100">
                    <img
                        src={`https://ui-avatars.com/api/?name=${currentUser?.username || 'User'}&background=005429&color=fff`}
                        alt="Profile"
                        className="w-7 h-7 rounded-full shadow-sm object-cover"
                    />
                    <div className="hidden md:block text-left">
                        <p className="text-xs font-semibold text-gray-700 leading-tight">
                            {currentUser?.username || 'User'}
                        </p>
                        <p className="text-[9px] text-gray-400 font-medium uppercase tracking-wider">
                            {typeof currentUser?.role === 'object' ? currentUser.role.name : (currentUser?.role || 'Admin')}
                        </p>
                    </div>
                </Link>
            </div>
        </header>
    )
}