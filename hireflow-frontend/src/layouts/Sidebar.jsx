
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Bot,
  Settings,
  X,
  Workflow,
  FileSpreadsheet
} from "lucide-react";

const Sidebar = ({ isOpen, closeSidebar }) => {
  const menuItems = [
    {
      title: "OVERVIEW",
      items: [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
      ],
    },
    {
      title: "RECRUITMENT",
      items: [
        { name: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
        { name: "Candidates", path: "/candidates", icon: Users },
        { name: "Import Candidates", path: "/import-candidates", icon: FileSpreadsheet },
      ],
    },
    {
      title: "TOOLS",
      items: [
        { name: "AI Assistant", path: "/ai-chat", icon: Bot },
      ],
    },
  ];

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Workflow size={23} />
          </div>

          <div className="brand-name">
            <h5>HireFlow<span>AI</span></h5>
            <small>Recruitment Platform</small>
          </div>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-menu">
          {menuItems.map((section) => (
            <div className="menu-section" key={section.title}>
              <p className="menu-heading">{section.title}</p>

              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `menu-link ${isActive ? "active" : ""}`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="menu-link">
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <div className="sidebar-version">
            <span className="status-dot"></span>
            System Operational
            <small>v1.0.0</small>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
