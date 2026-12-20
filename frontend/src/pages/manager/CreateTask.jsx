
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const CreateTask = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [employees, setEmployees] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        dueDate: "",
    });

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Fetch employees
    const fetchEmployees = async () => {
        try {
            const response = await API.get(`/projects/${projectId}`);

            const projectMembers = response.data.project.teamMembers || [];

            setEmployees(projectMembers);
        } catch (error) {
            console.log("Fetch project employees error:", error);
            const msg =
                error.response?.data?.message || "Failed to fetch project employees";
            setError(msg);
            showToast(msg, "error");
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Create task
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            await API.post(
                `/tasks/projects/${projectId}`,
                formData
            );
            showToast("Task created successfully!", "success");

            navigate("/manager/tasks");
        } catch (error) {
            showToast(
                error.response?.data?.message ||
                "Failed to create task",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6">

            <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Create Task
            </h1>

            <p className="text-gray-500 mb-6">
                Add a new task to your project
            </p>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-sm p-6 max-w-2xl"
            >

                {/* Task Title */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Task Title
                    </label>

                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter task title"
                        className="w-full border rounded-lg p-3"
                        required
                    />
                </div>

                {/* Description */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Description
                    </label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter task description"
                        rows="4"
                        className="w-full border rounded-lg p-3"
                        required
                    />
                </div>

                {/* Assign Employee */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Assign Employee
                    </label>

                    <select
                        name="assignedTo"
                        value={formData.assignedTo}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                        required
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

                {/* Priority */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Priority
                    </label>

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

                {/* Due Date */}
                <div className="mb-6">
                    <label className="block mb-2 font-medium">
                        Due Date
                    </label>

                    <input
                        type="date"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                        required
                    />
                </div>

                {error && (
                    <p className="text-red-500 mb-4">
                        {error}
                    </p>
                )}

                {/* Buttons */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={saving || loading || employees.length === 0}
                        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {saving ? "Creating..." : "Create Task"}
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

export default CreateTask;
