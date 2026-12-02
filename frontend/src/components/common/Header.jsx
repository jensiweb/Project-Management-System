import { Search, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Header = ({ searchPlaceholder = "Search projects, tasks..." }) => {
    const { user } = useAuth();

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
        : "U";

    return (
        <header className="bg-white border-b border-gray-100 px-6 lg:px-10 py-3.5 flex items-center justify-between sticky top-0 z-10 shadow-xs shrink-0">
            {/* Search Input */}
            <div className="relative w-full max-w-md hidden sm:block">
                <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder={searchPlaceholder}
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-50 border border-gray-200/80 text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
            </div>

            {/* Right User Bar */}
            <div className="flex items-center gap-4 ml-auto">
                <button className="relative w-9 h-9 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                </button>

                <div className="flex items-center gap-3 pl-2 cursor-pointer group">
                    <div className="w-9 h-9 rounded-full bg-[#044434] text-white flex items-center justify-center text-xs font-bold ring-2 ring-emerald-500/20">
                        {initials}
                    </div>
                    <div className="hidden sm:block text-left leading-tight">
                        <h4 className="text-xs font-bold text-gray-800 group-hover:text-emerald-700 transition-colors">
                            {user?.name || "User"}
                        </h4>
                        <p className="text-[11px] text-gray-400 capitalize">
                            {user?.role || "Member"}
                        </p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </div>
            </div>
        </header>
    );
};

export default Header;
