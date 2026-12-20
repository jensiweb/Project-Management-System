import React, { useEffect, useState } from "react";
import {
    FolderKanban,
    Plus,
    Calendar,
    Users,
    RefreshCw,
    AlertCircle,
    Clock,
    CheckCircle2,
    Briefcase,
} from "lucide-react";
import API from "../../services/api";

import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

const statusColors = {
    planning: "bg-blue-50 text-blue-700 border-blue-200",
    "in-progress": "bg-amber-50 text-amber-700 border-amber-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "on-hold": "bg-gray-100 text-gray-700 border-gray-200",
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { showToast } = useToast();

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");
            console.log("Fetching manager projects from API (/projects)...");
            const response = await API.get("/projects");
            console.log("Projects response received:", response.data);

            if (response.data?.projects) {
                setProjects(response.data.projects);
            } else {
                setProjects([]);
            }
        } catch (err) {
            console.error("Fetch projects error:", err);
            const errMsg =
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch projects. Please verify your connection or login session.";
            setError(errMsg);
            showToast(errMsg, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProject = async (projectId) => {
        try {
            await API.delete(`/projects/${projectId}`);

            showToast("Project deleted successfully!", "success");

            fetchProjects();
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to delete project!",
                "error"
            );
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
            {/* Top Bar / Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#044434] text-white flex items-center justify-center shadow-md">
                            <FolderKanban className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                                Projects Management
                            </h1>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Manage and monitor all projects assigned to your management portfolio
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchProjects}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs"
                    >
                        <RefreshCw
                            className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`}
                        />
                        Refresh
                    </button>

                    <button onClick={() => navigate("/manager/projects/create")} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md shadow-emerald-700/20 transition-all">
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        Create Project
                    </button>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-red-800">API Request Failed</h4>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                    <button
                        onClick={fetchProjects}
                        className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-16">
                    <div className="bg-white rounded-3xl p-8 border border-emerald-100 shadow-sm flex flex-col items-center max-w-sm w-full text-center">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                            <RefreshCw className="w-6 h-6 animate-spin" />
                        </div>
                        <h3 className="text-base font-bold text-gray-900">Loading Projects</h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Fetching projects from <code className="text-emerald-700">/api/projects</code>...
                        </p>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && projects.length === 0 && (
                <div className="bg-white rounded-3xl p-12 text-center border border-emerald-50 shadow-sm max-w-lg mx-auto">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No Projects Found</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        You have not created any projects yet. Click the button below to create your first project.
                    </p>
                    <button onClick={() => navigate("/manager/projects/create")}
                        className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-md hover:bg-emerald-700 transition-all">
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        Create Your First Project
                    </button>
                </div>
            )}

            {/* Projects Grid */}
            {!loading && !error && projects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="bg-white rounded-2xl p-5 border border-emerald-50 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <h2 className="text-base font-bold text-gray-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                                        {project.title}
                                    </h2>
                                    <span
                                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border capitalize shrink-0 ${statusColors[project.status] || "bg-gray-100 text-gray-700 border-gray-200"
                                            }`}
                                    >
                                        {project.status || "planning"}
                                    </span>
                                </div>

                                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                                    {project.description || "No description provided."}
                                </p>
                            </div>

                            <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-gray-400">
                                        <Calendar className="w-3.5 h-3.5" /> Due Date
                                    </span>
                                    <span className="font-semibold text-gray-700">
                                        {formatDate(project.dueDate)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-gray-400">
                                        <Users className="w-3.5 h-3.5" /> Team Members
                                    </span>
                                    <span className="font-semibold text-gray-700">
                                        {project.teamMembers?.length || 0} members
                                    </span>
                                </div>

                                <button
                                    onClick={() =>
                                        navigate(`/manager/projects/edit/${project._id}`)
                                    }
                                    className="mt-4 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-semibold"
                                >
                                    Edit Project
                                </button>

                                <button
                                    onClick={() =>
                                        navigate(`/manager/projects/${project._id}`)
                                    }
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                                >
                                    View Details
                                </button>

                                <button
                                    onClick={() => {
                                        if (window.confirm("Are you sure you want to delete this project?")) {
                                            handleDeleteProject(project._id);
                                        }
                                    }}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                                >
                                    Delete Project
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Projects;
