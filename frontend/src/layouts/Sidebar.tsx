import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  Drone,
  Monitor,
  FileText,
} from "lucide-react";

export function Sidebar() {
  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Mission Planning", path: "/missions", icon: Map },
    { name: "Fleet", path: "/fleet", icon: Drone },
    { name: "Monitoring", path: "/monitor", icon: Monitor },
    { name: "Reports", path: "/reports", icon: FileText },
  ];

  return (
    <aside className="bg-gray-100 dark:bg-gray-800 h-[calc(100vh-56px)] w-64 p-4 shadow-inner">
      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
