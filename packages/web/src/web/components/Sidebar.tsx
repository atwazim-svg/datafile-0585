import { Link, useLocation } from "wouter";
import { Users, UserPlus, Database, FileText, Home } from "lucide-react";

const navItems = [
  { icon: Home, label: "Dashboard", path: "/" },
  { icon: Users, label: "All Customers", path: "/customers" },
  { icon: UserPlus, label: "Add Customer", path: "/customers/new" },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Database size={18} className="text-white" />
          </div>
          <div>
            <p className="font-700 text-sm text-indigo-900 leading-tight">CustomerDB</p>
            <p className="text-xs text-gray-400">Travel Agency CRM</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = path === "/" ? location === "/" : location.startsWith(path);
          return (
            <Link key={path} to={path}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all text-sm font-medium ${
                  active
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                }`}
              >
                <Icon size={17} className={active ? "text-indigo-500" : "text-gray-400"} />
                {label}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2 px-2">
          <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
            <FileText size={13} className="text-indigo-500" />
          </div>
          <span className="text-xs text-gray-400">Passport & Visa Tracker</span>
        </div>
      </div>
    </aside>
  );
}
