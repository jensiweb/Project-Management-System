import { LayoutDashboard, FolderKanban, CheckSquare, User } from "lucide-react";
import Sidebar from "../common/Sidebar";

const EmployeeSidebar = ({ isOpen, onClose }) => {
    const navItems = [
        { name: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
        { name: "My Projects", path: "/employee/projects", icon: FolderKanban },
        { name: "My Tasks", path: "/employee/tasks", icon: CheckSquare },
        { name: "Profile", path: "/employee/profile", icon: User },
    ];

    return (
        <Sidebar
            items={navItems}
            brandTitle="ProjectPro"
            brandSubtitle="Management System"
            isOpen={isOpen}
            onClose={onClose}
        />
    );
};

export default EmployeeSidebar;
