
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { showToast } = useToast();

    const handleDeleteTask = async (taskId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/tasks/${taskId}`);

            showToast("Task deleted successfully!", "success");

            fetchTasks();
        } catch (error) {
            showToast(
                error.response?.data?.message || "Failed to delete task!",
                "error"
            );
        }
    };

    // Fetch Manager Projects
    const fetchProjects = async () => {
        try {
            setLoading(true);

            const response = await API.get("/projects");

            setProjects(response.data.projects || []);
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to fetch projects";
            setError(msg);
            showToast(msg, "error");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Tasks of Selected Project
    const fetchTasks = async () => {
        if (!selectedProject) {
            setTasks([]);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                `/tasks/projects/${selectedProject}`
            );

            setTasks(response.data.tasks || []);
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to fetch tasks";
            setError(msg);
            showToast(msg, "error");
            setTasks([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch projects when page loads
    useEffect(() => {
        fetchProjects();
    }, []);

    // Fetch tasks whenever selected project changes
    useEffect(() => {
        fetchTasks();
    }, [selectedProject]);

    return (
        <div className="p-6">

            {/* Select Project */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <label className="block font-medium mb-2">
                    Select Project
                </label>

                <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="w-full border rounded-lg p-3"
                >
                    <option value="">Choose a project</option>

                    {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                            {project.title}
                        </option>
                    ))}
                </select>
            </div>

            {/* Task List */}
            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">
                        Project Tasks
                    </h2>


                    <button
                        onClick={() =>
                            navigate(`/manager/tasks/create/${selectedProject}`)
                        }
                        disabled={!selectedProject}
                        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        + Create Task
                    </button>
                </div>

                {!selectedProject ? (
                    <p className="text-gray-500">
                        Please select a project to view tasks.
                    </p>
                ) : loading ? (
                    <p>Loading tasks...</p>
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : tasks.length === 0 ? (
                    <p className="text-gray-500">
                        No tasks available for this project.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {tasks.map((task) => (
                            <div
                                key={task._id}
                                className="border rounded-lg p-4"
                            >
                                <h3 className="font-semibold text-gray-800">
                                    {task.title}
                                </h3>

                                <p className="text-gray-500 mt-1">
                                    {task.description}
                                </p>

                                <p className="text-sm mt-2">
                                    Status: {task.status}
                                </p>

                                <button
                                    onClick={() =>
                                        navigate(`/manager/tasks/edit/${task._id}`)
                                    }
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDeleteTask(task._id)}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default Tasks;
