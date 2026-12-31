"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { MdDialpad, MdSave } from "react-icons/md";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Button from "@/app/dashboard/components/ui/Button";

export default function AnnouncementPinUpdate() {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(true);
  const [saving, setSaving] = useState(false);
  const { updateAnnouncementPin } = userRoadshowServices();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      Swal.fire("Invalid PIN", "The PIN must be exactly 4 digits.", "warning");
      return;
    }

    setSaving(true);
    try {
      const response = await updateAnnouncementPin(pin);
      if (response?.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Announcement PIN updated",
          showConfirmButton: false,
          timer: 2500,
        });
        setPin("");
      } else {
        Swal.fire("Failed", "Failed to update the PIN.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations / Security"
        title="Announcement PIN"
        description="Protect live TV scoreboard broadcasts with a shared 4-digit staff PIN."
      />

      <div className="flex justify-center pt-4">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/15">
              <MdDialpad className="text-2xl" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Update Broadcast PIN
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              This 4-digit PIN unlocks &ldquo;Announce to Live Screen&rdquo; on the attendance check-in page. Share it only with authorized event staff.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                New 4-Digit PIN <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={4}
                  required
                  placeholder="• • • •"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.55em] text-slate-900 placeholder:text-slate-300 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPin ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                {pin.length}/4 digits entered
              </p>
            </div>

            <Button type="submit" variant="accent" size="lg" className="w-full" loading={saving}>
              <MdSave className="text-base" /> Update PIN
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
