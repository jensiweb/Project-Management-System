
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";

const EmployeeProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/projects/my-projects");

            setProjects(response.data.projects || []);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to fetch projects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    if (loading) {
        return <p>Loading projects...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <div>
            <h2>My Projects</h2>

            {projects.length === 0 ? (
                <p>No projects assigned yet.</p>
            ) : (
                <div>
                    {projects.map((project) => (
                        <div key={project._id}>
                            <h3>{project.title}</h3>
                            <p>{project.description}</p>
                            <p>Status: {project.status}</p>
                            <p>
                                Start Date:{" "}
                                {new Date(project.startDate).toLocaleDateString()}
                            </p>
                            <p>
                                Due Date:{" "}
                                {new Date(project.dueDate).toLocaleDateString()}
                            </p>
                            <button
                                onClick={() => navigate(`/employee/projects/${project._id}`)}
                                className="mt-4 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                            >
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EmployeeProjects;
