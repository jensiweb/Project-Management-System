
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

const CreateProject = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        startDate: "",
        dueDate: "",
        teamMembers: [],
    });

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [employeesLoading, setEmployeesLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch available employees
    const fetchEmployees = async () => {
        try {
            const response = await API.get("/users/employees");

            setEmployees(
                response.data.employees || response.data.users || []
            );
        } catch (error) {
            console.error("Fetch employees error:", error);
            const msg = error.response?.data?.message || "Failed to load employees";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setEmployeesLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Select or deselect employee
    const handleEmployeeChange = (employeeId) => {
        setFormData((prev) => ({
            ...prev,
            teamMembers: prev.teamMembers.includes(employeeId)
                ? prev.teamMembers.filter((id) => id !== employeeId)
                : [...prev.teamMembers, employeeId],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            await API.post("/projects", formData);
            showToast("Project created successfully!", "success");

            navigate("/manager/projects");
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to create project",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Create Project
            </h1>

            <p className="text-gray-500 mb-6">
                Add a new project to your workspace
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
                        placeholder="Enter project title"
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
                        placeholder="Enter project description"
                        className="w-full border rounded-lg p-3"
                        rows="4"
                        required
                    />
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
                        <summary className="list-none cursor-pointer w-full border rounded-lg p-3 flex justify-between items-center bg-white">
                            <span className="text-gray-600">
                                {formData.teamMembers.length > 0
                                    ? `${formData.teamMembers.length} employees selected`
                                    : "Select employees"}
                            </span>

                            <span className="text-gray-500">▼</span>
                        </summary>

                        <div className="absolute z-20 mt-2 w-full bg-white border rounded-lg shadow-lg p-3 max-h-64 overflow-y-auto">

                            {employeesLoading ? (
                                <p className="text-sm text-gray-500">
                                    Loading employees...
                                </p>
                            ) : employees.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    No employees available
                                </p>
                            ) : (
                                employees.map((employee) => (
                                    <label
                                        key={employee._id}
                                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-green-50 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={formData.teamMembers.includes(employee._id)}
                                            onChange={() =>
                                                handleEmployeeChange(employee._id)
                                            }
                                            className="w-4 h-4 accent-green-600"
                                        />

                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {employee.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {employee.email}
                                            </p>
                                        </div>
                                    </label>
                                ))
                            )}
                        </div>
                    </details>

                    <div className="flex flex-wrap gap-2 mt-3">
                        {formData.teamMembers.map((id) => {
                            const employee = employees.find(
                                (emp) => emp._id === id
                            );

                            if (!employee) return null;

                            return (
                                <span
                                    key={id}
                                    className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs"
                                >
                                    {employee.name}
                                    <button
                                        type="button"
                                        onClick={() => handleEmployeeChange(id)}
                                        className="ml-2 font-bold"
                                    >
                                        ×
                                    </button>
                                </span>
                            );
                        })}
                    </div>
                </div>

                {error && (
                    <p className="text-red-500 mb-4">{error}</p>
                )}

                {/* Buttons */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={loading || employeesLoading}
                        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {loading ? "Creating..." : "Create Project"}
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

export default CreateProject;
