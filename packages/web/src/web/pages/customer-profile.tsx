import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useState, useRef } from "react";
import {
  ChevronLeft, Edit, Upload, Trash2, Eye, FileText, Image, File,
  Phone, Mail, MapPin, Loader, AlertCircle, CheckCircle, Calendar
} from "lucide-react";

type CustomerFile = {
  id: number;
  customerId: number;
  fileType: string;
  fileKey: string;
  fileName: string;
  fileSize: number | null;
  mimeType: string | null;
};

type Customer = {
  id: number;
  surname: string;
  otherName: string | null;
  bookingName: string | null;
  otherBookingName: string | null;
  passportNumber: string | null;
  dob: string | null;
  passportIssueDate: string | null;
  passportExpDate: string | null;
  visaNumber: string | null;
  visaIssueDate: string | null;
  visaExpDate: string | null;
  visaCountry: string | null;
  contactNum: string | null;
  email: string | null;
  address: string | null;
  other: string | null;
  specialRemarks: string | null;
  otherVisaDetails: string | null;
  extraVisaNumber: string | null;
};

function formatDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function getDaysUntil(d: string | null): number | null {
  if (!d) return null;
  return Math.floor((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function ExpiryBadge({ date }: { date: string | null }) {
  if (!date) return <span className="text-gray-400 text-sm">—</span>;
  const days = getDaysUntil(date);
  const expired = days !== null && days < 0;
  const soon = days !== null && days >= 0 && days <= 30;
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-700">{formatDate(date)}</span>
      {expired && <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-xs font-medium flex items-center gap-1"><AlertCircle size={10} /> Expired</span>}
      {soon && <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-xs font-medium flex items-center gap-1"><AlertCircle size={10} /> {days}d left</span>}
      {!expired && !soon && <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-medium flex items-center gap-1"><CheckCircle size={10} /> Valid</span>}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm text-gray-700 font-500">{value || "—"}</span>
    </div>
  );
}

const FILE_ZONES = [
  { type: "photo", label: "Photo", icon: Image, accept: "image/jpeg,image/png", desc: "JPG, PNG" },
  { type: "passport", label: "Passport Copy", icon: FileText, accept: "image/jpeg,image/png,application/pdf", desc: "JPG, PNG, PDF" },
  { type: "document", label: "Other Documents", icon: File, accept: "image/jpeg,image/png,application/pdf", desc: "JPG, PNG, PDF" },
];

function FileZone({
  zone,
  files,
  customerId,
  onUploaded,
  onDeleted,
}: {
  zone: typeof FILE_ZONES[0];
  files: CustomerFile[];
  customerId: number;
  onUploaded: () => void;
  onDeleted: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [viewUrl, setViewUrl] = useState<string | null>(null);
  const [viewLoading, setViewLoading] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const zoneFiles = files.filter((f) => f.fileType === zone.type);

  const deleteMutation = useMutation({
    mutationFn: async (fileId: number) => {
      await api.customers[":id"].files[":fileId"].$delete({
        param: { id: String(customerId), fileId: String(fileId) },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer", String(customerId)] });
      onDeleted();
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      // Get presigned URL
      const presignRes = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type }),
      });
      const { url, key } = await presignRes.json();

      if (!url) throw new Error("No presign URL — configure R2 storage");

      // Upload to R2
      await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      // Save file record
      await fetch(`/api/customers/${customerId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileType: zone.type,
          fileKey: key,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        }),
      });
      queryClient.invalidateQueries({ queryKey: ["customer", String(customerId)] });
      onUploaded();
    } catch (err: any) {
      alert(err.message || "Upload failed. Please configure R2 storage.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleView = async (file: CustomerFile) => {
    setViewLoading(file.id);
    try {
      const res = await fetch("/api/upload/view-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: file.fileKey }),
      });
      const data = await res.json();
      if (data.url) window.open(data.url, "_blank");
      else alert("Cannot view file — storage not configured");
    } catch {
      alert("Cannot view file");
    } finally {
      setViewLoading(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
          <zone.icon size={16} className="text-indigo-500" />
        </div>
        <div>
          <p className="font-600 text-sm text-gray-700">{zone.label}</p>
          <p className="text-xs text-gray-400">{zone.desc}</p>
        </div>
        <span className="ml-auto text-xs text-gray-400">{zoneFiles.length} file{zoneFiles.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Files list */}
      {zoneFiles.length > 0 && (
        <div className="space-y-2 mb-4">
          {zoneFiles.map((f) => (
            <div key={f.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-50 group">
              <div className="w-6 h-6 rounded flex items-center justify-center bg-indigo-100 flex-shrink-0">
                {f.mimeType?.startsWith("image") ? (
                  <Image size={12} className="text-indigo-500" />
                ) : (
                  <FileText size={12} className="text-indigo-500" />
                )}
              </div>
              <p className="text-xs text-gray-600 flex-1 truncate font-500">{f.fileName}</p>
              {f.fileSize && (
                <span className="text-xs text-gray-400 flex-shrink-0">{(f.fileSize / 1024).toFixed(0)}KB</span>
              )}
              <button
                onClick={() => handleView(f)}
                disabled={viewLoading === f.id}
                className="p-1 rounded hover:bg-indigo-100 text-indigo-400 transition-colors flex-shrink-0"
              >
                {viewLoading === f.id ? <Loader size={12} className="animate-spin" /> : <Eye size={12} />}
              </button>
              <button
                onClick={() => deleteMutation.mutate(f.id)}
                className="p-1 rounded hover:bg-red-100 text-red-400 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload zone */}
      <div
        onClick={() => inputRef.current?.click()}
        className={`flex-1 border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${
          uploading
            ? "border-indigo-300 bg-indigo-50"
            : "border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/50"
        }`}
      >
        {uploading ? (
          <>
            <Loader size={20} className="text-indigo-400 animate-spin mb-2" />
            <p className="text-xs text-indigo-400 font-medium">Uploading...</p>
          </>
        ) : (
          <>
            <Upload size={18} className="text-gray-300 mb-2" />
            <p className="text-xs text-gray-400 text-center">
              Click to upload<br />
              <span className="text-gray-300">{zone.desc}</span>
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={zone.accept}
          onChange={handleUpload}
          className="hidden"
        />
      </div>
    </div>
  );
}

export default function CustomerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      const res = await api.customers[":id"].$get({ param: { id } });
      return res.json();
    },
  });

  const customer: Customer | undefined = data?.customer;
  const files: CustomerFile[] = data?.files || [];

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["customer", id] });

  if (isLoading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <Loader size={24} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Customer not found</p>
          <Link to="/customers"><button className="mt-2 text-indigo-500 text-sm">← Back to list</button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/customers">
            <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
              <ChevronLeft size={20} />
            </button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
              <span className="text-indigo-600 font-700 text-lg">{customer.surname?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <h1 className="text-xl font-700 text-indigo-900">{customer.surname} {customer.otherName}</h1>
              <p className="text-xs text-gray-400">{customer.bookingName || "No booking name"}</p>
            </div>
          </div>
        </div>
        <Link to={`/customers/${id}/edit`}>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
            <Edit size={14} />
            Edit Profile
          </button>
        </Link>
      </div>

      <div className="space-y-5">
        {/* Contact row */}
        <div className="grid grid-cols-3 gap-4">
          {customer.contactNum && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Phone size={15} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="text-sm font-500 text-gray-700">{customer.contactNum}</p>
              </div>
            </div>
          )}
          {customer.email && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Mail size={15} className="text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm font-500 text-gray-700 truncate">{customer.email}</p>
              </div>
            </div>
          )}
          {customer.dob && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                <Calendar size={15} className="text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Date of Birth</p>
                <p className="text-sm font-500 text-gray-700">{formatDate(customer.dob)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Passport + Visa */}
        <div className="grid grid-cols-2 gap-5">
          {/* Passport */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-600 text-sm text-gray-700 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
              <FileText size={15} className="text-indigo-400" /> Passport
            </h3>
            <div className="space-y-3">
              <InfoRow label="Passport Number" value={customer.passportNumber} />
              <InfoRow label="Other Booking Name" value={customer.otherBookingName} />
              <div>
                <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">Issue Date</span>
                <p className="text-sm text-gray-700 font-500 mt-0.5">{formatDate(customer.passportIssueDate)}</p>
              </div>
              <div>
                <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">Expiry Date</span>
                <div className="mt-0.5"><ExpiryBadge date={customer.passportExpDate} /></div>
              </div>
            </div>
          </div>

          {/* Visa */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-600 text-sm text-gray-700 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
              <CheckCircle size={15} className="text-indigo-400" /> Visa
            </h3>
            <div className="space-y-3">
              <InfoRow label="Visa Number" value={customer.visaNumber} />
              <InfoRow label="Country" value={customer.visaCountry} />
              <div>
                <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">Issue Date</span>
                <p className="text-sm text-gray-700 font-500 mt-0.5">{formatDate(customer.visaIssueDate)}</p>
              </div>
              <div>
                <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">Expiry Date</span>
                <div className="mt-0.5"><ExpiryBadge date={customer.visaExpDate} /></div>
              </div>
              <InfoRow label="Other Visa Details" value={customer.otherVisaDetails} />
              <InfoRow label="Extra Visa Number" value={customer.extraVisaNumber} />
            </div>
          </div>
        </div>

        {/* Address + Remarks */}
        {(customer.address || customer.specialRemarks || customer.other) && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-600 text-sm text-gray-700 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
              <MapPin size={15} className="text-indigo-400" /> Additional Info
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Address" value={customer.address} />
              <InfoRow label="Other" value={customer.other} />
              {customer.specialRemarks && (
                <div className="col-span-2">
                  <span className="text-xs font-600 text-gray-400 uppercase tracking-wider">Special Remarks</span>
                  <p className="text-sm text-gray-700 mt-1 p-3 bg-amber-50 rounded-lg border border-amber-100">{customer.specialRemarks}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* File Upload Zones — 3 columns */}
        <div>
          <h3 className="font-600 text-sm text-gray-700 mb-3 flex items-center gap-2">
            <Upload size={15} className="text-indigo-400" /> Documents & Files
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {FILE_ZONES.map((zone) => (
              <FileZone
                key={zone.type}
                zone={zone}
                files={files}
                customerId={customer.id}
                onUploaded={refresh}
                onDeleted={refresh}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
