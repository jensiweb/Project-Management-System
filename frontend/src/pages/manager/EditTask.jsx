
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const EditTask = () => {
    const { taskId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        dueDate: "",
        status: "todo",
    });

    useEffect(() => {
        const fetchTask = async () => {
            try {
                setLoading(true);

                // Fetch task details
                const response = await API.get(`/tasks/${taskId}`);

                const task = response.data.task;

                setFormData({
                    title: task.title || "",
                    description: task.description || "",
                    assignedTo: task.assignedTo?._id || task.assignedTo || "",
                    priority: task.priority || "medium",
                    dueDate: task.dueDate
                        ? new Date(task.dueDate).toISOString().split("T")[0]
                        : "",
                    status: task.status || "todo",
                });

                // Fetch project details to get team members
                const projectResponse = await API.get(
                    `/projects/${task.project?._id || task.project}`
                );

                setEmployees(projectResponse.data.project.teamMembers || []);

            } catch (error) {
                const msg =
                    error.response?.data?.message || "Failed to fetch task";
                setError(msg);
                showToast(msg, "error");
            } finally {
                setLoading(false);
            }
        };

        fetchTask();
    }, [taskId]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");

            await API.put(`/tasks/${taskId}`, formData);

            showToast("Task updated successfully!", "success");

            navigate("/manager/tasks");
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to update task",
                "error"
            );
        }
    };

    if (loading) {
        return <p className="p-6">Loading task...</p>;
    }

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Edit Task</h1>

            {error && (
                <p className="text-red-500 mb-4">{error}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                    <label className="block mb-1">Task Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-1">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-1">Assign Employee</label>
                    <select
                        name="assignedTo"
                        value={formData.assignedTo}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3"
                    >
                        <option value="">Select Employee</option>

                        {employees.map((employee) => (
                            <option
                                key={employee._id}
                                value={employee._id}
                            >
                                {employee.name} ({employee.email})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block mb-1">Priority</label>
                    <select
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div>
                    <label className="block mb-1">Due Date</label>
                    <input
                        type="date"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-1">Status</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                    >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        className="bg-green-600 text-white px-5 py-2 rounded-lg"
                    >
                        Update Task
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/manager/tasks")}
                        className="border px-5 py-2 rounded-lg"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditTask;
