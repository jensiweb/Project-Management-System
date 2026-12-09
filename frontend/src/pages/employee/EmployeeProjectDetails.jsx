
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";

const EmployeeProjectDetails = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProject = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                `/projects/employee/${projectId}`
            );

            setProject(response.data.project);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch project details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
    }, [projectId]);

    const formatDate = (date) => {
        if (!date) return "N/A";
        return new Date(date).toLocaleDateString();
    };

    if (loading) {
        return <p>Loading project details...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!project) {
        return <p>Project not found.</p>;
    }

    return (
        <div className="space-y-5">
            <button
                onClick={() => navigate("/employee/projects")}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
            >
                Back to Projects
            </button>

            <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h1 className="text-2xl font-bold text-gray-900">
                    {project.title}
                </h1>

                <p className="text-gray-600 mt-3">
                    {project.description || "No description provided."}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-semibold capitalize">
                            {project.status}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Manager</p>
                        <p className="font-semibold">
                            {project.manager?.name || "N/A"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Start Date</p>
                        <p className="font-semibold">
                            {formatDate(project.startDate)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Due Date</p>
                        <p className="font-semibold">
                            {formatDate(project.dueDate)}
                        </p>
                    </div>
                </div>

                <div className="mt-6">
                    <h2 className="font-bold text-gray-900 mb-3">
                        Team Members
                    </h2>

                    {project.teamMembers?.length > 0 ? (
                        <ul className="space-y-2">
                            {project.teamMembers.map((member) => (
                                <li key={member._id} className="text-sm text-gray-700">
                                    {member.name} ({member.email})
                                </li>
                            ))}
                        </ul>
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
