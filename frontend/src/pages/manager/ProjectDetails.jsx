
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";

const ProjectDetails = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { showToast } = useToast();

    // Fetch project details
    const fetchProjectDetails = async () => {
        try {
            const response = await API.get(`/projects/${projectId}`);

            setProject(response.data.project);
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                "Failed to load project details";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjectDetails();
    }, [projectId]);

    if (loading) {
        return <div className="p-6">Loading project details...</div>;
    }

    if (error || !project) {
        return (
            <div className="p-6">
                <p className="text-red-500">
                    {error || "Project not found"}
                </p>
                <button
                    onClick={() => navigate("/manager/projects")}
                    className="mt-4 border px-4 py-2 rounded-lg"
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {project.title}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Project Details
                    </p>
                </div>

                <button
                    onClick={() =>
                        navigate(`/manager/projects/edit/${project._id}`)
                    }
                    className="bg-green-600 text-white px-5 py-2 rounded-lg"
                >
                    Edit Project
                </button>
            </div>

            {/* Project Information */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">
                    Project Information
                </h2>

                <p className="mb-3">
                    <strong>Description:</strong> {project.description}
                </p>

                <p className="mb-3">
                    <strong>Status:</strong> {project.status}
                </p>

                <p className="mb-3">
                    <strong>Start Date:</strong>{" "}
                    {new Date(project.startDate).toLocaleDateString()}
                </p>

                <p>
                    <strong>Due Date:</strong>{" "}
                    {new Date(project.dueDate).toLocaleDateString()}
                </p>
            </div>

            {/* Assigned Employees */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4">
                    Assigned Employees
                </h2>

                {project.teamMembers?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {project.teamMembers.map((employee) => (
                            <div
                                key={employee._id || employee}
                                className="border rounded-lg p-4"
                            >
                                <p className="font-medium">
                                    {employee.name || "Employee"}
                                </p>

                                <p className="text-sm text-gray-500">
                                    {employee.email || ""}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500">
                        No employees assigned to this project.
                    </p>
                )}
            </div>

            <button
                onClick={() => navigate("/manager/projects")}
                className="mt-6 border px-5 py-2 rounded-lg"
            >
                Back to Projects
            </button>
        </div>
    );
};

export default ProjectDetails;
