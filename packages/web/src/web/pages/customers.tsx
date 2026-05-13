import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { Search, UserPlus, Eye, Trash2, ChevronUp, ChevronDown } from "lucide-react";

type Customer = {
  id: number;
  surname: string;
  otherName: string | null;
  bookingName: string | null;
  passportNumber: string | null;
  dob: string | null;
  passportExpDate: string | null;
  visaNumber: string | null;
  visaCountry: string | null;
  visaExpDate: string | null;
  contactNum: string | null;
  email: string | null;
};

function isExpired(date: string | null) {
  if (!date) return false;
  return new Date(date) < new Date();
}

function isExpiringSoon(date: string | null) {
  if (!date) return false;
  const diff = (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 30;
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<string>("surname");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["customers", search],
    queryFn: async () => {
      const res = await api.customers.$get({ query: { search } });
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.customers[":id"].$delete({ param: { id: String(id) } });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  });

  const customers: Customer[] = data?.customers || [];

  const sorted = [...customers].sort((a, b) => {
    const av = (a as any)[sortField] || "";
    const bv = (b as any)[sortField] || "";
    return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

  const toggleSort = (field: string) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-flex flex-col">
      <ChevronUp size={10} className={sortField === field && sortDir === "asc" ? "text-indigo-500" : "text-gray-300"} />
      <ChevronDown size={10} className={sortField === field && sortDir === "desc" ? "text-indigo-500" : "text-gray-300"} />
    </span>
  );

  return (
    <div className="flex-1 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-700 text-indigo-900">Customers</h1>
          <p className="text-sm text-gray-400 mt-0.5">{customers.length} total records</p>
        </div>
        <Link to="/customers/new">
          <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors">
            <UserPlus size={15} />
            Add Customer
          </button>
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm mb-4">
        <div className="flex items-center px-4 border-b border-gray-100">
          <Search size={16} className="text-gray-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by name, passport, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 py-3.5 text-sm outline-none placeholder-gray-400"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-600 text-gray-400 uppercase tracking-wider">
                <th className="px-5 py-3 cursor-pointer hover:text-gray-600" onClick={() => toggleSort("surname")}>
                  Name <SortIcon field="surname" />
                </th>
                <th className="px-5 py-3 cursor-pointer hover:text-gray-600" onClick={() => toggleSort("passportNumber")}>
                  Passport <SortIcon field="passportNumber" />
                </th>
                <th className="px-5 py-3">Passport Exp.</th>
                <th className="px-5 py-3">Visa</th>
                <th className="px-5 py-3">Visa Exp.</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    {search ? "No customers match your search." : "No customers yet. Add one!"}
                  </td>
                </tr>
              ) : (
                sorted.map((cu) => {
                  const passExpired = isExpired(cu.passportExpDate);
                  const passExpSoon = isExpiringSoon(cu.passportExpDate);
                  const visaExpired = isExpired(cu.visaExpDate);
                  const visaExpSoon = isExpiringSoon(cu.visaExpDate);
                  return (
                    <tr key={cu.id} className="hover:bg-indigo-50/40 transition-colors group">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-indigo-600 font-600 text-xs">{cu.surname?.[0]?.toUpperCase() || "?"}</span>
                          </div>
                          <div>
                            <p className="font-500 text-gray-800">{cu.surname} {cu.otherName}</p>
                            <p className="text-xs text-gray-400 truncate max-w-[140px]">{cu.bookingName || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 font-mono text-xs">{cu.passportNumber || "—"}</td>
                      <td className="px-5 py-3.5">
                        {cu.passportExpDate ? (
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            passExpired ? "bg-red-50 text-red-600" :
                            passExpSoon ? "bg-amber-50 text-amber-600" :
                            "bg-gray-50 text-gray-500"
                          }`}>
                            {new Date(cu.passportExpDate).toLocaleDateString()}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {cu.visaNumber ? (
                          <div>
                            <p className="font-mono text-xs text-gray-600">{cu.visaNumber}</p>
                            {cu.visaCountry && (
                              <span className="text-xs text-indigo-500">{cu.visaCountry}</span>
                            )}
                          </div>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {cu.visaExpDate ? (
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            visaExpired ? "bg-red-50 text-red-600" :
                            visaExpSoon ? "bg-amber-50 text-amber-600" :
                            "bg-gray-50 text-gray-500"
                          }`}>
                            {new Date(cu.visaExpDate).toLocaleDateString()}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">{cu.contactNum || cu.email || "—"}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/customers/${cu.id}`}>
                            <button className="p-1.5 rounded-lg hover:bg-indigo-100 text-indigo-500 transition-colors">
                              <Eye size={14} />
                            </button>
                          </Link>
                          <button
                            onClick={() => {
                              if (confirm("Delete this customer?")) deleteMutation.mutate(cu.id);
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-100 text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
