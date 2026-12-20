import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FolderKanban,
    Calendar,
    Users,
    UserCheck,
    RefreshCw,
    AlertCircle,
    Briefcase,
    ArrowRight,
} from "lucide-react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const statusStyles = {
    planning: "bg-blue-50 text-blue-700 border-blue-200",
    "in-progress": "bg-amber-50 text-amber-700 border-amber-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "on-hold": "bg-gray-100 text-gray-700 border-gray-200",
};

const EmployeeProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { showToast } = useToast();

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/projects/my-projects");

            setProjects(response.data.projects || []);
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to fetch projects";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#044434] text-white flex items-center justify-center shadow-sm">
                        <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            My Projects
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Projects assigned to you ({projects.length})
                        </p>
                    </div>
                </div>

                <button
                    onClick={fetchProjects}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs disabled:opacity-60"
                >
                    <RefreshCw
                        className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-16">
                    <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm flex flex-col items-center max-w-sm w-full text-center">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                            <RefreshCw className="w-6 h-6 animate-spin" />
                        </div>
                        <h3 className="text-base font-bold text-gray-900">
                            Loading Projects
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Fetching your assigned projects...
                        </p>
                    </div>
                </div>
            )}

            {/* Error State */}
            {!loading && error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-red-800">
                            Unable to Load Projects
                        </h4>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                    <button
                        onClick={fetchProjects}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && projects.length === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center border border-emerald-50 shadow-sm max-w-lg mx-auto">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                        No Projects Assigned
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        No projects assigned yet. Once a manager adds you to a project, it will appear here.
                    </p>
                </div>
            )}

            {/* Projects Grid */}
            {!loading && !error && projects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between group"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-2.5">
                                    <h3 className="text-base font-bold text-gray-900 group-hover:text-[#044434] transition-colors line-clamp-1">
                                        {project.title}
                                    </h3>
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${
                                            statusStyles[project.status] ||
                                            "bg-gray-100 text-gray-700 border-gray-200"
                                        }`}
                                    >
                                        {project.status || "planning"}
                                    </span>
                                </div>

                                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed min-h-[2.25rem]">
                                    {project.description || "No description provided."}
                                </p>
                            </div>

                            <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-xs">
                                <div className="flex items-center justify-between text-gray-500">
                                    <span className="flex items-center gap-1.5 text-gray-400">
                                        <Calendar className="w-3.5 h-3.5" /> Start Date
                                    </span>
                                    <span className="font-medium text-gray-700">
                                        {formatDate(project.startDate)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-gray-500">
                                    <span className="flex items-center gap-1.5 text-gray-400">
                                        <Calendar className="w-3.5 h-3.5" /> Due Date
                                    </span>
                                    <span className="font-medium text-gray-700">
                                        {formatDate(project.dueDate)}
                                    </span>
                                </div>

                                {project.manager?.name && (
                                    <div className="flex items-center justify-between text-gray-500">
                                        <span className="flex items-center gap-1.5 text-gray-400">
                                            <UserCheck className="w-3.5 h-3.5" /> Manager
                                        </span>
                                        <span className="font-medium text-gray-700 truncate max-w-[140px]">
                                            {project.manager.name}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-gray-500">
                                    <span className="flex items-center gap-1.5 text-gray-400">
                                        <Users className="w-3.5 h-3.5" /> Team
                                    </span>
                                    <span className="font-medium text-gray-700">
                                        {project.teamMembers?.length || 0} members
                                    </span>
                                </div>

                                <button
                                    onClick={() => navigate(`/employee/projects/${project._id}`)}
                                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-xs"
                                >
                                    <span>View Details</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EmployeeProjects;
