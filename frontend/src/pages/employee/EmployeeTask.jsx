import React, { useEffect, useState } from "react";
import {
    CheckSquare,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    Calendar,
    FolderKanban,
    User,
    ClipboardList,
} from "lucide-react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const priorityStyles = {
    high: "bg-red-50 text-red-700 border-red-200",
    medium: "bg-amber-50 text-amber-700 border-amber-200",
    low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const statusSelectStyles = {
    todo: "bg-gray-50 text-gray-700 border-gray-200 focus:ring-gray-400",
    "in-progress": "bg-amber-50 text-amber-700 border-amber-200 focus:ring-amber-500",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200 focus:ring-emerald-500",
};

const EmployeeTask = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingTaskId, setUpdatingTaskId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const { showToast } = useToast();

    // Fetch employee tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/tasks/my-tasks");

            setTasks(response.data.tasks || []);
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to fetch tasks";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            setError("");
            setSuccess("");
            setUpdatingTaskId(taskId);

            await API.put(`/tasks/${taskId}`, {
                status: newStatus,
            });

            setSuccess("Task status updated successfully!");
            showToast("Task status updated successfully!", "success");

            await fetchTasks();
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                "Failed to update task status";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setUpdatingTaskId(null);
        }
    };

    useEffect(() => {
        fetchTasks();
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
                        <CheckSquare className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            My Tasks
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Total Tasks: {tasks.length}
                        </p>
                    </div>
                </div>

                <button
                    onClick={fetchTasks}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs disabled:opacity-60"
                >
                    <RefreshCw
                        className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Success Banner */}
            {success && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <p className="text-xs font-semibold text-emerald-800">{success}</p>
                </div>
            )}

            {/* Error Banner */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-red-800">
                            Unable to Load or Update Tasks
                        </h4>
                        <p className="text-xs text-red-600 mt-0.5">{error}</p>
                    </div>
                    <button
                        onClick={fetchTasks}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-16">
                    <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm flex flex-col items-center max-w-sm w-full text-center">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                            <RefreshCw className="w-6 h-6 animate-spin" />
                        </div>
                        <h3 className="text-base font-bold text-gray-900">
                            Loading Tasks
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Fetching your assigned tasks...
                        </p>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && tasks.length === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center border border-emerald-50 shadow-sm max-w-lg mx-auto">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                        <ClipboardList className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                        No Tasks Assigned
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        No tasks assigned yet. Tasks assigned to you by your manager will appear here.
                    </p>
                </div>
            )}

            {/* Tasks Table */}
            {!loading && tasks.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                    <th className="px-6 py-4">Task Title</th>
                                    <th className="px-6 py-4">Project</th>
                                    <th className="px-6 py-4">Priority</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Due Date</th>
                                    <th className="px-6 py-4">Created By</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 text-sm">
                                {tasks.map((task) => (
                                    <tr
                                        key={task._id}
                                        className="hover:bg-emerald-50/30 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-900">
                                                {task.title}
                                            </p>
                                            {task.description && (
                                                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1 max-w-xs">
                                                    {task.description}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                                                <FolderKanban className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                {task.project?.title || "N/A"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${
                                                    priorityStyles[task.priority] ||
                                                    "bg-gray-100 text-gray-700 border-gray-200"
                                                }`}
                                            >
                                                {task.priority || "medium"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <select
                                                value={task.status}
                                                disabled={updatingTaskId === task._id}
                                                onChange={(e) =>
                                                    handleStatusChange(task._id, e.target.value)
                                                }
                                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border outline-none cursor-pointer transition-all focus:ring-2 disabled:opacity-60 ${
                                                    statusSelectStyles[task.status] ||
                                                    "bg-gray-50 text-gray-700 border-gray-200"
                                                }`}
                                            >
                                                <option value="todo">Todo</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 whitespace-nowrap">
                                                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                {formatDate(task.dueDate)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 whitespace-nowrap">
                                                <User className="w-3.5 h-3.5 text-gray-400" />
                                                {task.createdBy?.name || "N/A"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeTask;
