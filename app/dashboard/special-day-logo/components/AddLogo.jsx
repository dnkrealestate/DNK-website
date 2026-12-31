"use client";

import React, { useEffect, useState } from "react";
import { MdSave, MdDelete } from "react-icons/md";
import logoDefult from "@/public/assets/logo/dnklogo_1.webp";
import { useProjectServices } from "@/services/projectServices";
import Swal from "sweetalert2";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";

const AddLogo = () => {
  const [logo, setLogo] = useState({ image: null });
  const [logoId, setLogoId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const { postLogo, putLogo, getLogoR, deleteLogo } = useProjectServices();

  useEffect(() => {
    fetchLogo();
  }, []);

  const fetchLogo = async () => {
    try {
      const response = await getLogoR();
      if (response.success && response.data.length > 0) {
        setLogo({ image: response.data[0].image });
        setLogoId(response.data[0]._id);
        setPreview(null);
      }
    } catch (err) {
      console.error("Failed to fetch logo:", err);
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogo({ image: file });
    setPreview(window.URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(logo.image instanceof File)) {
      Swal.fire("Select a logo", "Please choose a valid logo file first.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formdata = new FormData();
      formdata.append("image", logo.image);
      const response = logoId ? await putLogo(logoId, formdata) : await postLogo(formdata);
      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Site logo updated",
          showConfirmButton: false,
          timer: 2500,
        });
        fetchLogo();
      } else {
        Swal.fire("Failed", "Failed to save logo.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Logo upload failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Revert to default logo?",
      text: "The custom special-day logo will be removed from the live header.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, revert",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteLogo();
      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Reverted to default logo",
          showConfirmButton: false,
          timer: 2200,
        });
        setLogo({ image: null });
        setLogoId(null);
        setPreview(null);
      } else {
        Swal.fire("Failed", "Failed to delete logo.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Failed to delete logo", "error");
    }
  };

  const logoSrc =
    preview ||
    (typeof logo.image === "string" && logo.image ? WWURL + logo.image : logoDefult);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Site Settings"
        title="Special Day Logo"
        description="Temporarily override the website header logo for seasonal celebrations or special events."
      />

      <Card className="max-w-xl p-6">
        <form method="POST" encType="multipart/form-data" onSubmit={handleSubmit} className="space-y-5">
          <ImageDropzone
            id="image"
            name="image"
            label="Header Logo Override"
            src={logoSrc}
            alt="Site logo preview"
            onChange={handleFileInput}
            aspectClass="h-56 w-full"
            imgClassName="object-contain p-8"
            darkBg
            hint="Use a transparent PNG/WebP designed for dark header backgrounds"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              {logoId && (
                <Button type="button" variant="danger-soft" onClick={handleDelete}>
                  <MdDelete className="text-base" /> Revert to Default
                </Button>
              )}
            </div>
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {logoId ? "Update Logo" : "Publish Logo"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddLogo;
