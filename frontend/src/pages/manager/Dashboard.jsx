import { useEffect, useState } from "react";
import {
    Briefcase,
    Users,
    Check,
    Clock,
    Hourglass,
    CheckCircle2,
    Calendar,
    BarChart3,
    PieChart,
    TrendingUp,
    RefreshCw,
    AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import StatCard from "../../components/common/StatCard";

const ManagerDashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { user } = useAuth();
    const { showToast } = useToast();

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await API.get("/users/manager/dashboard");
            setDashboard(response.data.dashboard);
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                "Failed to load dashboard";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-emerald-950/5 border border-emerald-100 flex flex-col items-center max-w-sm w-full text-center">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                        <RefreshCw className="w-7 h-7 animate-spin" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Loading Dashboard</h3>
                    <p className="text-sm text-gray-500 mt-1">Preparing your managerial overview...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-emerald-950/5 border border-red-100 flex flex-col items-center max-w-md w-full text-center">
                    <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
                        <AlertCircle className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Unable to Load Dashboard</h3>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                    <button
                        onClick={fetchDashboard}
                        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-medium text-sm shadow-md hover:bg-emerald-800 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 text-center max-w-md w-full">
                    <p className="text-gray-600">No dashboard data found.</p>
                    <button
                        onClick={fetchDashboard}
                        className="mt-4 px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors"
                    >
                        Refresh
                    </button>
                </div>
            </div>
        );
    }

    // Calculations based strictly on API data
    const totalProjects = dashboard.totalProjects || 0;
    const totalEmployees = dashboard.totalEmployees || 0;
    const totalTasks = dashboard.totalTasks || 0;
    const pendingTasks = dashboard.pendingTasks || 0;
    const inProgressTasks = dashboard.inProgressTasks || 0;
    const completedTasks = dashboard.completedTasks || 0;

    const completionRate = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    const inProgressRate = totalTasks > 0
        ? Math.round((inProgressTasks / totalTasks) * 100)
        : 0;

    const pendingRate = totalTasks > 0
        ? Math.round((pendingTasks / totalTasks) * 100)
        : 0;

    // SVG Donut Math
    const circumference = 2 * Math.PI * 45; // ~282.74
    const pendingPercent = totalTasks > 0 ? pendingTasks / totalTasks : 0;
    const inProgressPercent = totalTasks > 0 ? inProgressTasks / totalTasks : 0;
    const completedPercent = totalTasks > 0 ? completedTasks / totalTasks : 0;

    const pendingDash = pendingPercent * circumference;
    const inProgressDash = inProgressPercent * circumference;
    const completedDash = completedPercent * circumference;

    const inProgressOffset = -pendingDash;
    const completedOffset = -(pendingDash + inProgressDash);

    // Current formatted date
    const currentDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                        Welcome Back, {user?.name ? user.name.split(" ")[0] : "Manager"}! 👋
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Operations & team metrics overview.
                    </p>
                </div>

                {/* Date Pill */}
                <div className="self-start sm:self-auto inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200/80 shadow-xs text-xs font-semibold text-gray-700">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>{currentDate}</span>
                </div>
            </div>

            {/* Stat Cards Row using Common StatCard Component */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                <StatCard
                    icon={Briefcase}
                    iconBg="bg-[#044434]"
                    label="Projects"
                    value={totalProjects}
                />
                <StatCard
                    icon={Users}
                    iconBg="bg-[#047857]"
                    label="Employees"
                    value={totalEmployees}
                />
                <StatCard
                    icon={Check}
                    iconBg="bg-[#065f46]"
                    label="Total Tasks"
                    value={totalTasks}
                />
                <StatCard
                    icon={Clock}
                    iconBg="bg-[#065f46]"
                    label="Pending"
                    value={pendingTasks}
                />
                <StatCard
                    icon={Hourglass}
                    iconBg="bg-[#047857]"
                    label="In Progress"
                    value={inProgressTasks}
                />
                <StatCard
                    icon={CheckCircle2}
                    iconBg="bg-[#059669]"
                    label="Completed"
                    value={completedTasks}
                />
            </div>

            {/* Analytics Section (100% Sourced from API Data) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Donut Chart - 5 Cols */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-emerald-600" />
                            <h3 className="font-bold text-gray-900 text-base">
                                Task Overview
                            </h3>
                        </div>
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                            Live Status
                        </span>
                    </div>

                    {/* Donut Chart & Legend */}
                    <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-auto">
                        <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="45"
                                    fill="transparent"
                                    stroke="#f1f5f9"
                                    strokeWidth="14"
                                />
                                {totalTasks > 0 ? (
                                    <>
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="45"
                                            fill="transparent"
                                            stroke="#f59e0b"
                                            strokeWidth="14"
                                            strokeDasharray={`${pendingDash} ${circumference}`}
                                            strokeDashoffset="0"
                                            className="transition-all duration-700"
                                        />
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="45"
                                            fill="transparent"
                                            stroke="#047857"
                                            strokeWidth="14"
                                            strokeDasharray={`${inProgressDash} ${circumference}`}
                                            strokeDashoffset={inProgressOffset}
                                            className="transition-all duration-700"
                                        />
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="45"
                                            fill="transparent"
                                            stroke="#34d399"
                                            strokeWidth="14"
                                            strokeDasharray={`${completedDash} ${circumference}`}
                                            strokeDashoffset={completedOffset}
                                            className="transition-all duration-700"
                                        />
                                    </>
                                ) : (
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="45"
                                        fill="transparent"
                                        stroke="#e2e8f0"
                                        strokeWidth="14"
                                    />
                                )}
                            </svg>
                            <div className="absolute flex flex-col items-center justify-center text-center">
                                <span className="text-3xl font-extrabold text-gray-900 leading-none">
                                    {totalTasks}
                                </span>
                                <span className="text-[11px] font-semibold text-gray-400 mt-1">
                                    Total Tasks
                                </span>
                            </div>
                        </div>

                        <div className="space-y-3.5 w-full sm:w-auto">
                            <div className="flex items-center justify-between sm:justify-start gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                    <span className="text-xs font-semibold text-gray-600">Pending</span>
                                </div>
                                <span className="text-xs font-bold text-gray-900 sm:ml-6">{pendingTasks}</span>
                            </div>

                            <div className="flex items-center justify-between sm:justify-start gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#047857]" />
                                    <span className="text-xs font-semibold text-gray-600">In Progress</span>
                                </div>
                                <span className="text-xs font-bold text-gray-900 sm:ml-6">{inProgressTasks}</span>
                            </div>

                            <div className="flex items-center justify-between sm:justify-start gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#34d399]" />
                                    <span className="text-xs font-semibold text-gray-600">Completed</span>
                                </div>
                                <span className="text-xs font-bold text-gray-900 sm:ml-6">{completedTasks}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Team & Delivery Execution Breakdown - 7 Cols */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-emerald-600" />
                            <h3 className="font-bold text-gray-900 text-base">
                                Delivery Progress & Team Workload
                            </h3>
                        </div>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                            {completionRate}% Delivered
                        </span>
                    </div>

                    {/* Progress Bars */}
                    <div className="space-y-4 my-auto">
                        <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span className="text-gray-600 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    Completed Deliverables
                                </span>
                                <span className="text-gray-900 font-bold">{completedTasks} / {totalTasks} ({completionRate}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                                    style={{ width: `${completionRate}%` }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span className="text-gray-600 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-teal-600" />
                                    Active In-Progress Tasks
                                </span>
                                <span className="text-gray-900 font-bold">{inProgressTasks} / {totalTasks} ({inProgressRate}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-teal-600 rounded-full transition-all duration-500"
                                    style={{ width: `${inProgressRate}%` }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span className="text-gray-600 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                                    Pending / Backlog
                                </span>
                                <span className="text-gray-900 font-bold">{pendingTasks} / {totalTasks} ({pendingRate}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                                    style={{ width: `${pendingRate}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Workload Ratios Footer */}
                    <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-gray-500">
                        <div>
                            <span>Team Members:</span>
                            <p className="text-gray-900 font-bold text-sm mt-0.5">{totalEmployees}</p>
                        </div>
                        <div>
                            <span>Tasks per Member:</span>
                            <p className="text-gray-900 font-bold text-sm mt-0.5">
                                {(totalTasks / (totalEmployees || 1)).toFixed(1)}
                            </p>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <span>Active Workload:</span>
                            <p className="text-emerald-700 font-bold text-sm mt-0.5">
                                {inProgressTasks + pendingTasks} Tasks
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Operational Summary Banner (Pure API Data) */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 border border-emerald-100 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#044434] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <TrendingUp className="w-6 h-6 text-emerald-300" />
                    </div>
                    <div>
                        <h4 className="text-base font-bold text-gray-900">
                            Team Operations Overview
                        </h4>
                        <p className="text-xs text-gray-600 mt-0.5">
                            {totalTasks === 0
                                ? "No tasks currently recorded. Create your first project and task to start monitoring."
                                : `${totalProjects} projects managed across ${totalEmployees} team members with ${completedTasks} of ${totalTasks} deliverables completed.`}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                    <span className="px-3.5 py-1.5 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-emerald-800 shadow-xs">
                        {totalProjects} Projects Active
                    </span>
                    <span className="px-3.5 py-1.5 rounded-xl bg-white border border-teal-200 text-xs font-bold text-teal-800 shadow-xs">
                        {totalEmployees} Members
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
