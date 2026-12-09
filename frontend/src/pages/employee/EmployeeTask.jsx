
import React, { useEffect, useState } from "react";
import API from "../../services/api";

const EmployeeTask = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch employee tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/tasks/my-tasks");

            setTasks(response.data.tasks);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to fetch tasks"
            );
        } finally {
            setLoading(false);
        }
    };



    const handleStatusChange = async (taskId, newStatus) => {
        try {
            setError("");
            setSuccess("");

            await API.put(`/tasks/${taskId}`, {
                status: newStatus,
            });

            setSuccess("Task status updated successfully!");

            await fetchTasks();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update task status"
            );
        }
    };


    useEffect(() => {
        fetchTasks();
    }, []);

    if (loading) {
        return <p>Loading tasks...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }


    return (
        <div>
            <h2>My Tasks</h2>

            {success && <p style={{ color: "green" }}>{success}</p>}

            {error && <p style={{ color: "red" }}>{error}</p>}

            <p>Total Tasks: {tasks.length}</p>

            {tasks.length === 0 ? (
                <p>No tasks assigned yet.</p>
            ) : (
                <table border="1" cellPadding="10" cellSpacing="0">
                    <thead>
                        <tr>
                            <th>Task Title</th>
                            <th>Project</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Due Date</th>
                            <th>Created By</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.map((task) => (
                            <tr key={task._id}>
                                <td>{task.title}</td>
                                <td>{task.project?.title}</td>
                                <td>{task.priority}</td>

                                <td>
                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            handleStatusChange(task._id, e.target.value)
                                        }
                                    >
                                        <option value="todo">Todo</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </td>

                                <td>
                                    {new Date(task.dueDate).toLocaleDateString()}
                                </td>
                                <td>{task.createdBy?.name}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

};

export default EmployeeTask;
