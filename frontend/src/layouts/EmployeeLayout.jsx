import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Check, Menu, X } from "lucide-react";
import EmployeeSidebar from "../components/employee/EmployeeSidebar";
import Header from "../components/common/Header";

const EmployeeLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="h-screen bg-[#f4f7f6] flex flex-col lg:flex-row font-sans text-gray-800 overflow-hidden">
            {/* Mobile Header Bar */}
            <div className="lg:hidden bg-[#044434] text-white p-4 flex items-center justify-between shadow-md sticky top-0 z-40 shrink-0">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold">
                        <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">ProjectPro</span>
                </div>
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-2 rounded-lg bg-emerald-800/60 hover:bg-emerald-800 text-white"
                >
                    {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Sidebar */}
            <EmployeeSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 flex flex-col bg-[#f4f7f6] h-screen overflow-y-auto">
                {/* Common Header */}
                <Header searchPlaceholder="Search projects, tasks..." />

                {/* Main Content */}
                <main className="p-6 lg:p-10 space-y-8 flex-1">
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
};

export default EmployeeLayout;
