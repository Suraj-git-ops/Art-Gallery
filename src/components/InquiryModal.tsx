import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  validateInquiryForm,
  type InquiryFormErrors,
  type InquiryFormValues,
} from '../utils/depthPath';

interface InquiryModalProps {
  open: boolean;
  initialSubject?: string;
  onClose: () => void;
}

export function InquiryModal({ open, initialSubject, onClose }: InquiryModalProps) {
  const [values, setValues] = useState<InquiryFormValues>({
    name: '',
    email: '',
    organization: '',
    message: '',
  });
  const [errors, setErrors] = useState<InquiryFormErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<InquiryFormValues | null>(null);

  useEffect(() => {
    if (open && initialSubject) {
      setValues((prev) => ({
        ...prev,
        message: prev.message || `I would like to request the archival dossier for ${initialSubject}.`,
      }));
    }
  }, [open, initialSubject]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmittedRecord({ ...values });
  };

  const handleResetAndClose = () => {
    setSubmittedRecord(null);
    setValues({ name: '', email: '', organization: '', message: '' });
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020202]/88 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg border border-[#EFEDE3]/18 bg-[#090909] p-6 sm:p-9 text-[#EFEDE3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EFEDE3]/12 pb-5">
          <div>
            <p className="text-[11px] font-light tracking-[0.14em] text-[#ffd51c]">
              Curatorial Studio · Commissions
            </p>
            <h2
              id="inquiry-modal-title"
              className="mt-1.5 font-editorial text-3xl font-light text-[#EFEDE3]"
            >
              Begin a <em className="italic">dialogue</em>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry dialog"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EFEDE3]/18 text-[#EFEDE3]/75 transition-colors hover:border-[#ffd51c] hover:text-[#EFEDE3] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submittedRecord ? (
          <div className="py-8 text-center" role="status" aria-live="polite">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#ffd51c]/60 bg-[#ffd51c]/12 text-[#ffd51c]">
              <Check className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-editorial text-2xl font-light text-[#EFEDE3]">
              Inquiry received, {submittedRecord.name}
            </h3>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#EFEDE3]/70">
              Our curatorial desk has logged your note for{' '}
              <span className="text-[#EFEDE3]">{submittedRecord.email}</span> and will respond within two studio days.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-7 rounded-full border border-[#EFEDE3]/28 px-6 py-2.5 text-xs font-light tracking-[0.06em] text-[#EFEDE3] transition-colors hover:border-[#ffd51c] hover:text-[#ffd51c] cursor-pointer"
            >
              Return to Experience
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="inquiry-name"
                className="block text-xs font-light tracking-[0.06em] text-[#EFEDE3]/70"
              >
                Full Name
              </label>
              <input
                id="inquiry-name"
                type="text"
                value={values.name}
                onChange={(e) => {
                  setValues((v) => ({ ...v, name: e.target.value }));
                  if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                placeholder="Clara Lindqvist"
                className="mt-1.5 w-full border-b border-[#EFEDE3]/22 bg-transparent py-2.5 text-sm font-light text-[#EFEDE3] placeholder:text-[#EFEDE3]/30 focus:border-[#ffd51c] focus:outline-none"
              />
              {errors.name && (
                <p id="inquiry-name-error" className="mt-1.5 text-xs text-[#F4A261]" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="inquiry-email"
                className="block text-xs font-light tracking-[0.06em] text-[#EFEDE3]/70"
              >
                Email Address
              </label>
              <input
                id="inquiry-email"
                type="email"
                value={values.email}
                onChange={(e) => {
                  setValues((v) => ({ ...v, email: e.target.value }));
                  if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                placeholder="clara@botanical-foundation.org"
                className="mt-1.5 w-full border-b border-[#EFEDE3]/22 bg-transparent py-2.5 text-sm font-light text-[#EFEDE3] placeholder:text-[#EFEDE3]/30 focus:border-[#ffd51c] focus:outline-none"
              />
              {errors.email && (
                <p id="inquiry-email-error" className="mt-1.5 text-xs text-[#F4A261]" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="inquiry-org"
                className="block text-xs font-light tracking-[0.06em] text-[#EFEDE3]/70"
              >
                Institution or Studio (optional)
              </label>
              <input
                id="inquiry-org"
                type="text"
                value={values.organization}
                onChange={(e) => setValues((v) => ({ ...v, organization: e.target.value }))}
                placeholder="Nordic Ecological Pavilion"
                className="mt-1.5 w-full border-b border-[#EFEDE3]/22 bg-transparent py-2.5 text-sm font-light text-[#EFEDE3] placeholder:text-[#EFEDE3]/30 focus:border-[#ffd51c] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-message"
                className="block text-xs font-light tracking-[0.06em] text-[#EFEDE3]/70"
              >
                Project Brief
              </label>
              <textarea
                id="inquiry-message"
                rows={3}
                value={values.message}
                onChange={(e) => {
                  setValues((v) => ({ ...v, message: e.target.value }));
                  if (errors.message) setErrors((err) => ({ ...err, message: undefined }));
                }}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'inquiry-message-error' : undefined}
                placeholder="Share your site, exhibition timeframe, or ecological objectives..."
                className="mt-1.5 w-full resize-none border-b border-[#EFEDE3]/22 bg-transparent py-2 text-sm font-light leading-relaxed text-[#EFEDE3] placeholder:text-[#EFEDE3]/30 focus:border-[#ffd51c] focus:outline-none"
              />
              {errors.message && (
                <p id="inquiry-message-error" className="mt-1.5 text-xs text-[#F4A261]" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-light tracking-[0.05em] text-[#EFEDE3]/60 transition-colors hover:text-[#EFEDE3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full border border-[#ffd51c]/70 bg-[#ffd51c] px-6 py-2.5 text-xs font-medium tracking-[0.05em] text-[#020202] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd51c]"
              >
                Send Inquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
