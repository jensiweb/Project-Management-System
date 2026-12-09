import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ManagerDashboard from "./pages/manager/Dashboard";
import EmployeeDashboard from "./pages/employee/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import ManagerLayout from "./layouts/ManagerLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";
import CreateProject from "./pages/manager/CreateProject";
import EditProject from "./pages/manager/EditProject";
import ProjectDetails from "./pages/manager/ProjectDetails";
import Tasks from "./pages/manager/Tasks";
import CreateTask from "./pages/manager/CreateTask";
import EditTask from "./pages/manager/EditTask";
import Employees from "./pages/manager/Employees";
import Profile from "./pages/common/Profile";
import Projects from "./pages/manager/Projects";
import EmployeeProjects from "./pages/employee/EmployeeProjects";
import EmployeeProjectDetails from "./pages/employee/EmployeeProjectDetails";
import EmployeeTask from "./pages/employee/EmployeeTask";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Manager Routes with Layout */}
        <Route
          path="/manager"
          element={
            <ProtectedRoute allowedRole="manager">
              <ManagerLayout />
            </ProtectedRoute>
          }
        >

          <Route path="profile" element={<Profile />} />

          <Route
            path="projects/create"
            element={<CreateProject />}
          />

          <Route path="projects/edit/:projectId" element={<EditProject />} />

          <Route
            path="projects/:projectId"
            element={<ProjectDetails />}
          />

          <Route
            path="tasks/create/:projectId"
            element={<CreateTask />}
          />

          <Route path="employees" element={<Employees />} />

          <Route path="tasks/edit/:taskId" element={<EditTask />} />

          <Route index element={<ManagerDashboard />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Employee Routes with Layout */}
        <Route
          path="/employee"
          element={
            <ProtectedRoute allowedRole="employee">
              <EmployeeLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<EmployeeDashboard />} />
          <Route path="dashboard" element={<EmployeeDashboard />} />
          <Route path="projects" element={<EmployeeProjects />} />
          <Route
            path="projects/:projectId"
            element={<EmployeeProjectDetails />}
          />
          <Route path="tasks" element={<EmployeeTask />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Default route */}
        <Route path="/" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
