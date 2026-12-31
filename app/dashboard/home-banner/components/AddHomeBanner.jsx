"use client";

import React, { useEffect, useState } from "react";
import { MdSave, MdClear, MdCampaign } from "react-icons/md";
import HomeBannerDefault from "@/public/assets/icons/coverimage.webp";
import AboutBannerDefault from "@/public/assets/icons/adposter.webp";
import { useProjectServices } from "@/services/projectServices";
import Swal from "sweetalert2";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";
import { Input, Textarea } from "../../components/ui/Field";

export const AddHomeBanner = () => {
  const [homeBanner, setHomeBanner] = useState({
    image: null,
    mobileImage: null,
    aboutImage: null,
    bannerTitle: "",
    bannerSubTitle: "",
    announcement: "",
  });

  const [homeBannerId, setHomeBannerId] = useState(null);
  const [imageUrl, setImageUrl] = useState(HomeBannerDefault);
  const [mobileImageUrl, setMobileImageUrl] = useState(AboutBannerDefault);
  const [aboutImageUrl, setAboutImageUrl] = useState(AboutBannerDefault);
  const [saving, setSaving] = useState(false);

  const { putHomeBanner, postHomeBannerImage, getHomeBannerR } = useProjectServices();

  useEffect(() => {
    fetchBanner();
  }, []);

  const fetchBanner = async () => {
    try {
      const response = await getHomeBannerR();
      if (response.success && response.data.length > 0) {
        const data = response.data[0];
        setHomeBanner({
          image: data.image || null,
          mobileImage: data.mobileImage || null,
          aboutImage: data.aboutImage || null,
          bannerTitle: data.bannerTitle || "",
          bannerSubTitle: data.bannerSubTitle || "",
          announcement: data.announcement || "",
        });
        setHomeBannerId(data._id);
        if (data.image) setImageUrl(WWURL + data.image);
        if (data.mobileImage) setMobileImageUrl(WWURL + data.mobileImage);
        if (data.aboutImage) setAboutImageUrl(WWURL + data.aboutImage);
      }
    } catch (err) {
      console.error("Failed to fetch Home Banner:", err);
    }
  };

  const handleFileInput = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHomeBanner((prev) => ({ ...prev, [type]: file }));
    const url = URL.createObjectURL(file);
    if (type === "image") setImageUrl(url);
    else if (type === "mobileImage") setMobileImageUrl(url);
    else if (type === "aboutImage") setAboutImageUrl(url);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHomeBanner((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formdata = new FormData();
      if (homeBanner.image instanceof File) formdata.append("image", homeBanner.image);
      if (homeBanner.mobileImage instanceof File) formdata.append("mobileImage", homeBanner.mobileImage);
      if (homeBanner.aboutImage instanceof File) formdata.append("aboutImage", homeBanner.aboutImage);
      formdata.append("bannerTitle", homeBanner.bannerTitle);
      formdata.append("bannerSubTitle", homeBanner.bannerSubTitle);
      formdata.append("announcement", homeBanner.announcement);

      const response = homeBannerId
        ? await putHomeBanner(homeBannerId, formdata)
        : await postHomeBannerImage(formdata);

      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "General settings saved",
          showConfirmButton: false,
          timer: 2500,
        });
        fetchBanner();
      } else {
        Swal.fire("Failed", "Failed to save home banner.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Banner upload failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Site Settings"
        title="General Settings"
        description="Manage the website breaking-news ticker, hero banners, headlines, and about imagery."
      />

      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
        {/* Announcement Ticker */}
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <MdCampaign className="text-lg" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Breaking News & Announcement Ticker
              </h3>
              <p className="text-xs text-slate-500">
                Shown in the gold bar at the top of the main website. Separate multiple items with •
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Input
              wrapperClassName="flex-1"
              name="announcement"
              value={homeBanner.announcement}
              onChange={handleChange}
              placeholder="New launch in Dubai Hills • Book your private tour today"
              required
            />
            <Button
              type="button"
              variant="danger-soft"
              onClick={() => setHomeBanner((prev) => ({ ...prev, announcement: "" }))}
            >
              <MdClear className="text-base" /> Clear
            </Button>
          </div>
        </Card>

        {/* Hero Copy */}
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Hero Headlines</h3>
          <Input
            label="Banner Title"
            name="bannerTitle"
            required
            value={homeBanner.bannerTitle}
            onChange={handleChange}
            placeholder="Main homepage heading"
          />
          <Textarea
            label="Banner Sub Title"
            name="bannerSubTitle"
            rows={3}
            value={homeBanner.bannerSubTitle || ""}
            onChange={handleChange}
            placeholder="Supporting subtitle shown under the main headline"
          />
        </Card>

        {/* Images */}
        <Card className="p-6 space-y-5">
          <h3 className="text-sm font-semibold text-slate-900">Homepage & About Media</h3>
          <ImageDropzone
            id="image"
            name="image"
            label="Desktop Hero Banner"
            src={imageUrl}
            alt="Desktop home banner"
            onChange={(e) => handleFileInput(e, "image")}
            aspectClass="h-72 w-full"
            hint="Wide landscape image (1920×900px recommended)"
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ImageDropzone
              id="mobileImage"
              name="mobileImage"
              label="Mobile Hero Banner"
              src={mobileImageUrl}
              alt="Mobile hero banner"
              onChange={(e) => handleFileInput(e, "mobileImage")}
              aspectClass="h-64 w-full"
              hint="Portrait or square image optimized for mobile screens"
            />
            <ImageDropzone
              id="aboutImage"
              name="aboutImage"
              label="About Section Image"
              src={aboutImageUrl}
              alt="About section banner"
              onChange={(e) => handleFileInput(e, "aboutImage")}
              aspectClass="h-64 w-full"
              hint="Displayed on the homepage & About page"
            />
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" variant="accent" size="lg" loading={saving}>
              <MdSave className="text-base" />
              {homeBannerId ? "Save Settings" : "Create Settings"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};

export default AddHomeBanner;
