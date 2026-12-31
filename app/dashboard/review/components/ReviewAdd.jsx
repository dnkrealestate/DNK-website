"use client";

import React, { Suspense, useEffect, useState } from "react";
import { MdSave, MdClear } from "react-icons/md";
import avatar from "@/public/assets/icons/avatar.webp";
import { userReviewServices } from "@/services/reviewServices";
import Swal from "sweetalert2";
import ViewReview from "./ViewReview";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";
import { Input, Textarea } from "../../components/ui/Field";

const ReviewAdd = (props) => {
  const initialState = {
    image: null,
    name: "",
    message: "",
  };

  const [addReview, setAddReview] = useState(initialState);
  const [imageUrl, setImageUrl] = useState({ image: null });
  const [submit, setSubmit] = useState(false);
  const [saving, setSaving] = useState(false);

  const { postReview, getReviewR, putReview } = userReviewServices();

  useEffect(() => {
    if (props.mode === "update" && props.user_id) {
      fetchReview(props.user_id);
    }
  }, [props.mode, props.user_id]);

  const fetchReview = async (id) => {
    try {
      const response = await getReviewR(id);
      if (response?.data) {
        setAddReview(response.data);
        setImageUrl({
          image: response.data.imageUrl?.image || null,
        });
      }
    } catch (err) {
      console.error("Failed to fetch review details:", err);
    }
  };

  const handleChange = (e) => {
    setAddReview((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileInput = (e) => {
    const field = e.target.name;
    const file = e.target.files?.[0];
    if (!file) return;
    setAddReview((prev) => ({ ...prev, [field]: file }));
    setImageUrl((prev) => ({
      ...prev,
      [field]: window.URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!addReview.name?.trim() || !addReview.message?.trim()) {
      Swal.fire("Missing fields", "Please enter both author name and review message.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formdata = new FormData();
      for (const [key, value] of Object.entries(addReview)) {
        if (value instanceof File || typeof value === "string") {
          formdata.append(key, value);
        }
      }

      let response;
      if (addReview.id) {
        response = await putReview(addReview.id, formdata);
      } else {
        response = await postReview(formdata);
      }

      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: addReview.id ? "Review updated" : "Review added",
          showConfirmButton: false,
          timer: 2500,
        });
        handleReset();
        setSubmit((s) => !s);
        if (props.user_id) fetchReview(props.user_id);
      } else {
        Swal.fire("Failed", "Could not save review.", "error");
      }
    } catch (err) {
      Swal.fire("Failed", err?.response?.data?.message || "Error submitting review.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setAddReview(initialState);
    setImageUrl({ image: null });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People / Testimonials"
        title={addReview.id ? "Edit Review" : "Client Reviews"}
        description="Add and curate verified client testimonials shown across the website."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[120px_1fr]">
            <ImageDropzone
              id="image"
              name="image"
              label="Avatar"
              src={imageUrl.image || avatar}
              alt="Client avatar"
              onChange={handleFileInput}
              aspectClass="h-28 w-28 rounded-full"
              imgClassName="object-cover"
            />
            <div className="space-y-4">
              <Input
                label="Author Name"
                name="name"
                required
                value={addReview.name || ""}
                onChange={handleChange}
                placeholder="e.g. Sarah Al Mansoori"
              />
              <Textarea
                label="Testimonial Message"
                name="message"
                required
                rows={4}
                value={addReview.message || ""}
                onChange={handleChange}
                placeholder="Share the client's experience..."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={handleReset}>
              <MdClear className="text-base" /> Clear
            </Button>
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {addReview.id ? "Update Review" : "Add Review"}
            </Button>
          </div>
        </form>
      </Card>

      <Suspense fallback={null}>
        <ViewReview {...{ addReview, setAddReview, submit }} />
      </Suspense>
    </div>
  );
};

export default ReviewAdd;
