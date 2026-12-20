import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    FolderKanban,
    Calendar,
    UserCheck,
    Users,
    RefreshCw,
    AlertCircle,
    Briefcase,
    Mail,
} from "lucide-react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const statusStyles = {
    planning: "bg-blue-50 text-blue-700 border-blue-200",
    "in-progress": "bg-amber-50 text-amber-700 border-amber-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "on-hold": "bg-gray-100 text-gray-700 border-gray-200",
};

const EmployeeProjectDetails = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { showToast } = useToast();

    const fetchProject = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                `/projects/employee/${projectId}`
            );

            setProject(response.data.project);
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                "Failed to fetch project details";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
    }, [projectId]);

    const formatDate = (date) => {
        if (!date) return "N/A";
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm flex flex-col items-center max-w-sm w-full text-center">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                        <RefreshCw className="w-6 h-6 animate-spin" />
                    </div>
                    <h3 className="text-base font-bold text-gray-900">
                        Loading Project Details
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                        Fetching project overview and team info...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-4">
                <button
                    onClick={() => navigate("/employee/projects")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Projects
                </button>

                <div className="p-5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-red-800">
                            Unable to Load Project
                        </h4>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                    <button
                        onClick={fetchProject}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="space-y-4">
                <button
                    onClick={() => navigate("/employee/projects")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Projects
                </button>

                <div className="bg-white rounded-2xl p-12 text-center border border-emerald-50 shadow-sm max-w-lg mx-auto">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                        Project Not Found
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                        The requested project could not be found.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 max-w-5xl">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
                <button
                    onClick={() => navigate("/employee/projects")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 hover:border-emerald-200 transition-colors shadow-xs"
                >
                    <ArrowLeft className="w-4 h-4 text-emerald-700" />
                    Back to Projects
                </button>

                <button
                    onClick={fetchProject}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Refresh
                </button>
            </div>

            {/* Single Unified Project Details Card */}
            <div className="bg-white rounded-2xl p-6 lg:p-8 border border-gray-100 shadow-sm space-y-6">
                {/* Project Title, Status & Description */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#044434] text-white flex items-center justify-center shrink-0 shadow-sm">
                            <FolderKanban className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                                {project.title}
                            </h1>
                            <p className="text-sm text-gray-600 mt-2 leading-relaxed max-w-3xl">
                                {project.description || "No description provided."}
                            </p>
                        </div>
                    </div>

                    <span
                        className={`self-start px-3 py-1 rounded-full text-xs font-semibold border capitalize shrink-0 ${statusStyles[project.status] ||
                            "bg-gray-100 text-gray-700 border-gray-200"
                            }`}
                    >
                        {project.status || "planning"}
                    </span>
                </div>

                {/* Project Metadata Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 py-5 border-t border-b border-gray-100">
                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                            Manager
                        </p>
                        <p className="text-sm font-bold text-gray-900 mt-1">
                            {project.manager?.name || "N/A"}
                        </p>
                        {project.manager?.email && (
                            <p className="text-xs text-gray-500 truncate mt-0.5">
                                {project.manager.email}
                            </p>
                        )}
                    </div>

                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            <FolderKanban className="w-3.5 h-3.5 text-emerald-700" />
                            Status
                        </p>
                        <p className="text-sm font-bold text-gray-900 capitalize mt-1">
                            {project.status || "planning"}
                        </p>
                    </div>

                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                            Start Date
                        </p>
                        <p className="text-sm font-bold text-gray-900 mt-1">
                            {formatDate(project.startDate)}
                        </p>
                    </div>

                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                            Due Date
                        </p>
                        <p className="text-sm font-bold text-gray-900 mt-1">
                            {formatDate(project.dueDate)}
                        </p>
                    </div>
                </div>

                {/* Team Members Section Inside Same Card */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900">
                            <Users className="w-4 h-4 text-emerald-700" />
                            Team Members
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
                            {project.teamMembers?.length || 0} Members
                        </span>
                    </div>

                    {project.teamMembers?.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {project.teamMembers.map((member) => (
                                <div
                                    key={member._id}
                                    className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-[#f4f7f6]/70 hover:border-emerald-200 transition-colors"
                                >
                                    <div className="w-9 h-9 rounded-full bg-[#044434] text-white flex items-center justify-center text-xs font-bold shrink-0">
                                        {getInitials(member.name)}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {member.name}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                                            <Mail className="w-3 h-3 text-gray-400 shrink-0" />
                                            {member.email}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No team members found.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeProjectDetails;
