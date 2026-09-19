import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { enquiryMessage, openWhatsApp } from "@/lib/site";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const inputCls =
  "w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/35 transition-colors duration-300 focus:border-terra focus:outline-none focus:ring-2 focus:ring-terra/25";

export const EnquiryForm = ({ compact = false }) => {
  const [form, setForm] = useState({ name: "", cls: "", subject: "", contact: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter the student's name";
    if (!form.cls.trim()) errs.cls = "Please enter the class";
    if (!form.subject.trim()) errs.subject = "Please enter the subject";
    if (!/^\d{10}$/.test(form.contact.trim())) errs.contact = "Enter a valid 10-digit number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      await fetch(`${API}/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), cls: form.cls.trim(), subject: form.subject.trim(), contact: form.contact.trim() }),
      });
    } catch {
      /* WhatsApp redirect still proceeds */
    }
    toast.success("Redirecting you to WhatsApp to confirm your enquiry…");
    openWhatsApp(enquiryMessage(form));
    setForm({ name: "", cls: "", subject: "", contact: "" });
    setErrors({});
    setSending(false);
  };

  return (
    <form data-testid="enquiry-form" onSubmit={submit} noValidate className={compact ? "" : "rounded-3xl border border-terra/30 bg-white p-6 shadow-[0_30px_80px_-40px_rgba(27,35,64,0.35)] sm:p-8"}>
      <div className="space-y-4">
        <div>
          <label htmlFor="enquiry-name" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.18em] text-forest/70">Name</label>
          <input id="enquiry-name" data-testid="enquiry-name-input" value={form.name} onChange={set("name")} placeholder="Student's full name" className={inputCls} />
          {errors.name && <p data-testid="enquiry-name-error" className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-class" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.18em] text-forest/70">Class</label>
            <input id="enquiry-class" data-testid="enquiry-class-input" value={form.cls} onChange={set("cls")} placeholder="e.g. 10th / 12th / IPMAT" className={inputCls} />
            {errors.cls && <p data-testid="enquiry-class-error" className="mt-1 text-xs font-semibold text-red-600">{errors.cls}</p>}
          </div>
          <div>
            <label htmlFor="enquiry-subject" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.18em] text-forest/70">Subject</label>
            <input id="enquiry-subject" data-testid="enquiry-subject-input" value={form.subject} onChange={set("subject")} placeholder="e.g. Maths, Commerce" className={inputCls} />
            {errors.subject && <p data-testid="enquiry-subject-error" className="mt-1 text-xs font-semibold text-red-600">{errors.subject}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="enquiry-contact" className="mb-1.5 block text-xs font-bold uppercase tracking-[0.18em] text-forest/70">Contact Number</label>
          <input id="enquiry-contact" data-testid="enquiry-contact-input" value={form.contact} onChange={set("contact")} placeholder="10-digit mobile number" inputMode="numeric" maxLength={10} className={inputCls} />
          {errors.contact && <p data-testid="enquiry-contact-error" className="mt-1 text-xs font-semibold text-red-600">{errors.contact}</p>}
        </div>
      </div>
      <button
        data-testid="enquiry-submit-button"
        type="submit"
        disabled={sending}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-bold text-cream transition-all duration-300 hover:scale-[1.02] hover:bg-[#131A33] disabled:opacity-60"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        {sending ? "Opening WhatsApp…" : "Send Enquiry on WhatsApp"}
      </button>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal/45">
        Your details open pre-filled in WhatsApp — just tap Send once. Nothing is shared publicly.
      </p>
    </form>
  );
};
