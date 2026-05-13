import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { Users, UserPlus, FileText, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => (await api.customers.$get()).json(),
  });

  const customers = data?.customers || [];
  const today = new Date();

  // Expiring in 30 days
  const expiringSoon = customers.filter((c: any) => {
    const dates = [c.passportExpDate, c.visaExpDate].filter(Boolean);
    return dates.some((d) => {
      const diff = (new Date(d).getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 30;
    });
  });

  const stats = [
    { label: "Total Customers", value: customers.length, icon: Users, color: "bg-indigo-500", light: "bg-indigo-50 text-indigo-600" },
    { label: "Expiring Soon", value: expiringSoon.length, icon: AlertCircle, color: "bg-amber-500", light: "bg-amber-50 text-amber-600" },
    { label: "With Visa", value: customers.filter((c: any) => c.visaNumber).length, icon: FileText, color: "bg-emerald-500", light: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <div className="flex-1 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-700 text-indigo-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Welcome back — here's an overview</p>
        </div>
        <Link to="/customers/new">
          <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors">
            <UserPlus size={16} />
            Add Customer
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-5 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500 font-medium">{s.label}</span>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.light}`}>
                <s.icon size={17} />
              </div>
            </div>
            {isLoading ? (
              <div className="h-8 w-12 bg-gray-100 rounded animate-pulse" />
            ) : (
              <p className="text-3xl font-700 text-indigo-900">{s.value}</p>
            )}
          </div>
        ))}
      </div>

      {/* Recent */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-600 text-gray-800 text-sm">Recent Customers</h2>
          <Link to="/customers">
            <span className="text-xs text-indigo-500 hover:text-indigo-700 cursor-pointer font-medium">View all →</span>
          </Link>
        </div>
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-gray-50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={32} className="text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">No customers yet</p>
            <Link to="/customers/new">
              <button className="mt-3 text-indigo-500 text-sm hover:underline">Add your first customer</button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {customers.slice(-5).reverse().map((cu: any) => (
              <Link key={cu.id} to={`/customers/${cu.id}`}>
                <div className="flex items-center px-6 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <span className="text-indigo-600 font-600 text-sm">{cu.surname?.[0]?.toUpperCase() || "?"}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-500 text-sm text-gray-800 truncate">{cu.surname} {cu.otherName}</p>
                    <p className="text-xs text-gray-400 truncate">{cu.passportNumber || "No passport"} • {cu.email || cu.contactNum || "—"}</p>
                  </div>
                  {cu.visaCountry && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium flex-shrink-0">
                      {cu.visaCountry}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
