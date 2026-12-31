"use client";

import React, { useEffect, useState } from "react";
import { MdSave } from "react-icons/md";
import AdPoster from "@/public/assets/icons/adposter.webp";
import Swal from "sweetalert2";
import { useProjectServices } from "@/services/projectServices";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";

const AddAdImage = () => {
  const [adPoster, setAdPoster] = useState({ image: null });
  const [adId, setAdId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const { getAdR, putAd, postAdImage } = useProjectServices();

  useEffect(() => {
    fetchAd();
  }, []);

  const fetchAd = async () => {
    try {
      const response = await getAdR();
      if (response.success && response.data.length > 0) {
        const adData = response.data[0];
        setAdPoster({ image: adData.image });
        setAdId(adData._id);
        setPreview(null);
      }
    } catch (err) {
      console.error("Failed to fetch ad image:", err);
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAdPoster({ image: file });
    setPreview(window.URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(adPoster.image instanceof File)) {
      Swal.fire("Select an image", "Please choose a new advertisement image first.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("image", adPoster.image);

      const response = adId ? await putAd(adId, formData) : await postAdImage(formData);
      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Advertisement updated",
          showConfirmButton: false,
          timer: 2500,
        });
        fetchAd();
      } else {
        Swal.fire("Failed", "Update failed", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Error updating ad image", "error");
    } finally {
      setSaving(false);
    }
  };

  const imgSrc =
    preview ||
    (typeof adPoster.image === "string" && adPoster.image
      ? `${WWURL}${adPoster.image}`
      : AdPoster);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content / Campaigns"
        title={adId ? "Pop-up Advertisement" : "Add Advertisement"}
        description="Upload the promotional poster displayed inside website lead pop-up modals."
      />

      <Card className="max-w-xl p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5">
          <ImageDropzone
            id="image"
            name="image"
            label="Advertisement Poster"
            src={imgSrc}
            alt="Advertisement preview"
            onChange={handleFileInput}
            aspectClass="h-80 w-full"
            imgClassName="object-contain p-2"
            hint="Click to upload a square or portrait poster (WebP/PNG/JPG)."
          />
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {adId ? "Save Changes" : "Upload Ad"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddAdImage;
