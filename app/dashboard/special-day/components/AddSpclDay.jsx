"use client";

import React, { useEffect, useState } from "react";
import { MdSave, MdDelete } from "react-icons/md";
import eventDefult from "@/public/assets/icons/adposter.webp";
import { useProjectServices } from "@/services/projectServices";
import Swal from "sweetalert2";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";

const AddSpclDay = () => {
  const [event, setEvent] = useState({ image: null });
  const [eventId, setEventId] = useState(null);
  const [imageUrl, setImageUrl] = useState(eventDefult);
  const [saving, setSaving] = useState(false);

  const { postEvent, putEvent, getEventR, deleteEvent } = useProjectServices();

  useEffect(() => {
    fetchEvent();
  }, []);

  const fetchEvent = async () => {
    try {
      const response = await getEventR();
      if (response.success && response.data.length > 0) {
        const eventImage = response.data[0].image;
        setEvent({ image: eventImage });
        setEventId(response.data[0]._id);
        setImageUrl(WWURL + eventImage);
      }
    } catch (err) {
      console.error("Failed to fetch event:", err);
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvent({ image: file });
    setImageUrl(window.URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(event.image instanceof File)) {
      Swal.fire("Select an image", "Please upload a valid graphic first.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formdata = new FormData();
      formdata.append("image", event.image);
      const response = eventId ? await putEvent(eventId, formdata) : await postEvent(formdata);
      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Special day graphic saved",
          showConfirmButton: false,
          timer: 2500,
        });
        fetchEvent();
      } else {
        Swal.fire("Failed", "Failed to save event notification.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Upload failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Remove special day wish?",
      text: "The active event graphic will be removed from the live homepage.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, remove",
    });
    if (!result.isConfirmed) return;

    try {
      const response = await deleteEvent();
      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Removed successfully",
          showConfirmButton: false,
          timer: 2200,
        });
        setEvent({ image: null });
        setEventId(null);
        setImageUrl(eventDefult);
      } else {
        Swal.fire("Failed", "Failed to delete the event.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Failed to delete", "error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Site Settings"
        title="Special Day Wish"
        description="Display a temporary holiday or event greeting graphic on the website."
      />

      <Card className="max-w-2xl p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5">
          <ImageDropzone
            id="image"
            name="image"
            label="Event Notification Graphic"
            src={typeof imageUrl === "string" ? imageUrl : eventDefult}
            alt="Special day event graphic"
            onChange={handleFileInput}
            aspectClass="h-80 w-full"
            imgClassName="object-contain p-3"
            darkBg
            hint="Click to replace with a holiday greeting (transparent PNG/WebP recommended)"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              {eventId && (
                <Button type="button" variant="danger-soft" onClick={handleDelete}>
                  <MdDelete className="text-base" /> Remove Active Wish
                </Button>
              )}
            </div>
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {eventId ? "Update Graphic" : "Publish Graphic"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddSpclDay;
