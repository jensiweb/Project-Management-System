import { LayoutDashboard, FolderKanban, Users, User } from "lucide-react";
import Sidebar from "../common/Sidebar";

const ManagerSidebar = ({ isOpen, onClose }) => {
    const navItems = [
        { name: "Dashboard", path: "/manager/dashboard", icon: LayoutDashboard },
        { name: "Projects", path: "/manager/projects", icon: FolderKanban },
        { name: "Employee", path: "/manager/employees", icon: User },
        { name: "Team & Tasks", path: "/manager/tasks", icon: Users },
        { name: "Profile", path: "/manager/profile", icon: User },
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

export default ManagerSidebar;
