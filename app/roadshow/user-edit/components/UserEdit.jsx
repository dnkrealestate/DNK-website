"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { MdLock, MdSave } from "react-icons/md";
import { userUserServices } from "@/services/userServices";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Button from "@/app/dashboard/components/ui/Button";
import { Skeleton } from "@/app/dashboard/components/ui/Skeleton";

export default function UserEdit() {
  const { getUser, putUser } = userUserServices();
  const [addUser, setAddUser] = useState({ _id: null, email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getUser();
        if (response?.sucess && response?.data) {
          setAddUser({
            _id: response.data._id,
            email: response.data.email,
            password: "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch user details:", err);
        Swal.fire("Error", "Failed to fetch user data", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!addUser.password) {
      Swal.fire("Warning", "Please enter a new password.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formdata = new FormData();
      formdata.append("password", addUser.password);
      const response = await putUser(addUser._id, formdata);

      if (response?.sucess) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Password updated",
          showConfirmButton: false,
          timer: 2500,
        });
        setAddUser((prev) => ({ ...prev, password: "" }));
      } else {
        Swal.fire("Failed", "Failed to update password.", "error");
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
        eyebrow="Account / Security"
        title="Change Password"
        description="Update the sign-in password for your active DNK staff account."
      />

      <div className="flex justify-center pt-4">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2C45]/10 text-[#0F2C45]">
              <MdLock className="text-2xl" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Account Security</h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose a strong password with letters, numbers, and symbols.
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Account Email
                </label>
                <input
                  value={addUser.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={addUser.password}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="accent" size="lg" className="mt-2 w-full" loading={saving}>
                <MdSave className="text-base" /> Update Password
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
