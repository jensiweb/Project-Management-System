
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { showToast } = useToast();

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/users/employees");

            setEmployees(response.data.employees || []);
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                "Failed to fetch employees";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Employees
                    </h1>
                    <p className="text-gray-500 mt-1">
                        View all registered employees
                    </p>
                </div>

                <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg">
                    Total Employees: {employees.length}
                </div>
            </div>

            {loading ? (
                <p>Loading employees...</p>
            ) : error ? (
                <p className="text-red-500">{error}</p>
            ) : employees.length === 0 ? (
                <p className="text-gray-500">
                    No employees found.
                </p>
            ) : (
                <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-4">#</th>
                                <th className="p-4">Employee Name</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Total Projects</th>
                                <th className="p-4">Assigned Projects</th>
                                <th className="p-4">Joined Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map((employee, index) => (
                                <tr key={employee._id} className="border-t">
                                    <td className="p-4">{index + 1}</td>

                                    <td className="p-4 font-medium">
                                        {employee.name}
                                    </td>

                                    <td className="p-4 text-gray-600">
                                        {employee.email}
                                    </td>

                                    <td className="p-4">
                                        {employee.assignedProjects?.length || 0}
                                    </td>

                                    <td className="p-4">
                                        {employee.assignedProjects?.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {employee.assignedProjects.map((project) => (
                                                    <span
                                                        key={project._id}
                                                        className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm"
                                                    >
                                                        {project.title}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">
                                                No projects assigned
                                            </span>
                                        )}
                                    </td>

                                    <td className="p-4 text-gray-600">
                                        {employee.createdAt
                                            ? new Date(employee.createdAt).toLocaleDateString()
                                            : "-"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}
        </div>
    );
};

export default Employees;
