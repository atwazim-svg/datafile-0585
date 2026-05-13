import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { ChevronLeft, Save, Loader } from "lucide-react";
import { Link } from "wouter";

type FormData = {
  surname: string;
  otherName: string;
  bookingName: string;
  otherBookingName: string;
  passportNumber: string;
  dob: string;
  passportIssueDate: string;
  passportExpDate: string;
  visaNumber: string;
  visaIssueDate: string;
  visaExpDate: string;
  visaCountry: string;
  contactNum: string;
  email: string;
  address: string;
  other: string;
  specialRemarks: string;
  otherVisaDetails: string;
  extraVisaNumber: string;
};

const EMPTY: FormData = {
  surname: "", otherName: "", bookingName: "", otherBookingName: "",
  passportNumber: "", dob: "", passportIssueDate: "", passportExpDate: "",
  visaNumber: "", visaIssueDate: "", visaExpDate: "", visaCountry: "",
  contactNum: "", email: "", address: "", other: "", specialRemarks: "",
  otherVisaDetails: "", extraVisaNumber: "",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-600 text-gray-500 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputClass = "w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all placeholder-gray-300";

export default function CustomerFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormData>(EMPTY);

  const { data, isLoading: loadingCustomer } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      const res = await api.customers[":id"].$get({ param: { id: id! } });
      return res.json();
    },
    enabled: isEdit,
  });

  useEffect(() => {
    if (data?.customer) {
      const c = data.customer;
      setForm({
        surname: c.surname || "",
        otherName: c.otherName || "",
        bookingName: c.bookingName || "",
        otherBookingName: c.otherBookingName || "",
        passportNumber: c.passportNumber || "",
        dob: c.dob ? c.dob.split("T")[0] : "",
        passportIssueDate: c.passportIssueDate ? c.passportIssueDate.split("T")[0] : "",
        passportExpDate: c.passportExpDate ? c.passportExpDate.split("T")[0] : "",
        visaNumber: c.visaNumber || "",
        visaIssueDate: c.visaIssueDate ? c.visaIssueDate.split("T")[0] : "",
        visaExpDate: c.visaExpDate ? c.visaExpDate.split("T")[0] : "",
        visaCountry: c.visaCountry || "",
        contactNum: c.contactNum || "",
        email: c.email || "",
        address: c.address || "",
        other: c.other || "",
        specialRemarks: c.specialRemarks || "",
        otherVisaDetails: c.otherVisaDetails || "",
        extraVisaNumber: c.extraVisaNumber || "",
      });
    }
  }, [data]);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const createMutation = useMutation({
    mutationFn: async (d: FormData) => {
      const res = await api.customers.$post({ json: d });
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      navigate(`/customers/${data.customer.id}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (d: FormData) => {
      const res = await api.customers[":id"].$put({ param: { id: id! }, json: d });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customer", id] });
      navigate(`/customers/${id}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) updateMutation.mutate(form);
    else createMutation.mutate(form);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEdit && loadingCustomer) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <Loader size={24} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to={isEdit ? `/customers/${id}` : "/customers"}>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft size={20} />
          </button>
        </Link>
        <div>
          <h1 className="text-xl font-700 text-indigo-900">{isEdit ? "Edit Customer" : "New Customer"}</h1>
          <p className="text-xs text-gray-400">{isEdit ? "Update customer information" : "Fill in the details below"}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Personal Info */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-600 text-gray-700 text-sm mb-5 pb-2 border-b border-gray-100">Personal Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Surname *">
              <input required value={form.surname} onChange={set("surname")} placeholder="Family name" className={inputClass} />
            </Field>
            <Field label="Other Name">
              <input value={form.otherName} onChange={set("otherName")} placeholder="Given / middle name" className={inputClass} />
            </Field>
            <Field label="Booking Name">
              <input value={form.bookingName} onChange={set("bookingName")} placeholder="Name as on booking" className={inputClass} />
            </Field>
            <Field label="Other Booking Name">
              <input value={form.otherBookingName} onChange={set("otherBookingName")} placeholder="Alternate booking name" className={inputClass} />
            </Field>
            <Field label="Date of Birth">
              <input type="date" value={form.dob} onChange={set("dob")} className={inputClass} />
            </Field>
            <Field label="Contact Number">
              <input value={form.contactNum} onChange={set("contactNum")} placeholder="+94 77 000 0000" className={inputClass} />
            </Field>
            <Field label="Email">
              <input type="email" value={form.email} onChange={set("email")} placeholder="email@example.com" className={inputClass} />
            </Field>
            <Field label="Other">
              <input value={form.other} onChange={set("other")} placeholder="Additional info" className={inputClass} />
            </Field>
            <Field label="Address">
              <input value={form.address} onChange={set("address")} placeholder="Full address" className={inputClass} />
            </Field>
          </div>
        </div>

        {/* Passport */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-600 text-gray-700 text-sm mb-5 pb-2 border-b border-gray-100">Passport Details</h2>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Passport Number">
              <input value={form.passportNumber} onChange={set("passportNumber")} placeholder="P0000000" className={inputClass} />
            </Field>
            <Field label="Issue Date">
              <input type="date" value={form.passportIssueDate} onChange={set("passportIssueDate")} className={inputClass} />
            </Field>
            <Field label="Expiry Date">
              <input type="date" value={form.passportExpDate} onChange={set("passportExpDate")} className={inputClass} />
            </Field>
          </div>
        </div>

        {/* Visa */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-600 text-gray-700 text-sm mb-5 pb-2 border-b border-gray-100">Visa Details</h2>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Visa Number">
              <input value={form.visaNumber} onChange={set("visaNumber")} placeholder="G00000000" className={inputClass} />
            </Field>
            <Field label="Issue Date">
              <input type="date" value={form.visaIssueDate} onChange={set("visaIssueDate")} className={inputClass} />
            </Field>
            <Field label="Expiry Date">
              <input type="date" value={form.visaExpDate} onChange={set("visaExpDate")} className={inputClass} />
            </Field>
            <Field label="Visa Country">
              <input value={form.visaCountry} onChange={set("visaCountry")} placeholder="e.g. INDIA, DUBAI" className={inputClass} />
            </Field>
            <Field label="Other Visa Details">
              <input value={form.otherVisaDetails} onChange={set("otherVisaDetails")} placeholder="Extra visa info" className={inputClass} />
            </Field>
            <Field label="Extra Visa Number">
              <input value={form.extraVisaNumber} onChange={set("extraVisaNumber")} placeholder="Secondary visa number" className={inputClass} />
            </Field>
          </div>
        </div>

        {/* Remarks */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-600 text-gray-700 text-sm mb-5 pb-2 border-b border-gray-100">Special Remarks</h2>
          <textarea
            value={form.specialRemarks}
            onChange={set("specialRemarks")}
            rows={3}
            placeholder="Any special notes or remarks..."
            className={inputClass + " resize-none"}
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pb-6">
          <Link to={isEdit ? `/customers/${id}` : "/customers"}>
            <button type="button" className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isPending ? <Loader size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? "Save Changes" : "Create Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}
