
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

const EditProject = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { projectId } = useParams();
    const [employees, setEmployees] = useState([]);
    const [selectedEmployees, setSelectedEmployees] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        status: "planning",
        startDate: "",
        dueDate: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleEmployeeChange = (employeeId) => {
        setSelectedEmployees((prev) =>
            prev.includes(employeeId)
                ? prev.filter((id) => id !== employeeId)
                : [...prev, employeeId]
        );
    };

    // Convert date into YYYY-MM-DD for date input
    const formatDate = (date) => {
        if (!date) return "";

        const d = new Date(date);

        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Fetch existing project details
    const fetchData = async () => {
        try {
            const [projectResponse, employeeResponse] = await Promise.all([
                API.get(`/projects/${projectId}`),
                API.get("/users/employees"),
            ]);

            const project = projectResponse.data.project;

            setFormData({
                title: project.title || "",
                description: project.description || "",
                status: project.status || "planning",
                startDate: project.startDate?.split("T")[0] || "",
                dueDate: project.dueDate?.split("T")[0] || "",
            });

            setEmployees(
                employeeResponse.data.employees ||
                employeeResponse.data.users ||
                []
            );

            setSelectedEmployees(
                (project.teamMembers || []).map((member) =>
                    typeof member === "string" ? member : member._id
                )
            );
        } catch (error) {
            console.error("Error fetching project data:", error);
            showToast(
                error.response?.data?.message || "Failed to load project data",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Update project
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            await API.put(`/projects/${projectId}`, {
                ...formData,
                teamMembers: selectedEmployees,
            });
            showToast("Project updated successfully!", "success");
            navigate("/manager/projects");
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to update project",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-6">Loading project details...</div>;
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Edit Project
            </h1>

            <p className="text-gray-500 mb-6">
                Update your project information
            </p>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow-sm p-6 max-w-2xl"
            >
                {/* Project Title */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Project Title
                    </label>

                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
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
                        rows="4"
                        className="w-full border rounded-lg p-3"
                        required
                    />
                </div>

                {/* Project Status */}
                <div className="mb-5">
                    <label className="block mb-2 font-medium">
                        Project Status
                    </label>

                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-3"
                    >
                        <option value="planning">Planning</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="on-hold">On Hold</option>
                    </select>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                    <div>
                        <label className="block mb-2 font-medium">
                            Start Date
                        </label>

                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-3"
                            required
                        />
                    </div>

                    <div>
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

                </div>

                {/* Assign Employees Dropdown */}
                <div className="mb-6">
                    <label className="block mb-2 font-medium">
                        Assign Employees
                    </label>

                    <details className="relative">
                        <summary className="w-full border rounded-lg p-3 cursor-pointer flex justify-between items-center">
                            <span>
                                {selectedEmployees.length > 0
                                    ? `${selectedEmployees.length} employees selected`
                                    : "Select employees"}
                            </span>

                            <span>▼</span>
                        </summary>

                        <div className="absolute z-10 w-full bg-white border rounded-lg shadow-md mt-2 p-3 max-h-52 overflow-y-auto">
                            {employees.length === 0 ? (
                                <p className="text-gray-500">No employees available</p>
                            ) : (
                                employees.map((employee) => (
                                    <label
                                        key={employee._id}
                                        className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedEmployees.includes(employee._id)}
                                            onChange={() =>
                                                handleEmployeeChange(employee._id)
                                            }
                                        />

                                        <div>
                                            <p className="font-medium">{employee.name}</p>
                                            <small className="text-gray-500">
                                                {employee.email}
                                            </small>
                                        </div>
                                    </label>
                                ))
                            )}
                        </div>
                    </details>
                </div>

                {error && (
                    <p className="text-red-500 mb-4">{error}</p>
                )}

                {/* Buttons */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Project"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/manager/projects")}
                        className="border px-5 py-2 rounded-lg"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProject;