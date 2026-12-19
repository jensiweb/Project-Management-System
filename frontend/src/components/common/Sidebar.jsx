import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Check, Rocket } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const Sidebar = ({
    items = [],
    brandTitle = "ProjectPro",
    brandSubtitle = "Management System",
    isOpen = false,
    onClose,
}) => {
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const { showToast } = useToast();

    const handleLogout = async () => {
        try {
            await API.post("/auth/logout");
            setUser(null);
            showToast("Logout successful!", "success");
            navigate("/login", { replace: true });
        } catch (error) {
            console.log("Logout error:", error);
            showToast("Logout failed. Please try again.", "error");
        }
    };

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-black/40 z-20 lg:hidden backdrop-blur-xs"
                />
            )}

            {/* Sidebar Container */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 bg-[#044434] text-white flex flex-col justify-between shrink-0 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static h-screen select-none ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div>
                    {/* Brand Header */}
                    <div className="p-6 border-b border-emerald-800/40">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Check className="w-6 h-6 stroke-[3]" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-white leading-none">
                                    {brandTitle}
                                </h1>
                                <p className="text-[11px] text-emerald-200/80 tracking-wide mt-1">
                                    {brandSubtitle}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Items */}
                    <nav className="p-4 space-y-1.5 mt-2">
                        {items.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive
                                            ? "bg-[#10b981] text-white shadow-md shadow-emerald-950/20"
                                            : "text-emerald-100/70 hover:bg-emerald-800/50 hover:text-white"
                                        }`
                                    }
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-emerald-100/70 hover:bg-emerald-800/50 hover:text-white transition-all duration-200 text-left"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </button>
                    </nav>
                </div>

                {/* Bottom Watermark */}
                <div className="p-6 relative overflow-hidden">
                    <div className="flex flex-col items-center text-center opacity-30 pointer-events-none mb-1">
                        <Rocket className="w-16 h-16 text-emerald-200" />
                    </div>
                    <p className="text-[11px] font-medium text-emerald-200/50 text-center tracking-widest uppercase">
                        Plan • Track • Achieve
                    </p>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
