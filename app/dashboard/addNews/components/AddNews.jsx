"use client";

import React, { Suspense, useEffect, useState } from "react";
import { MdSave, MdClear } from "react-icons/md";
import newsImage from "@/public/assets/icons/image_demo.webp";
import { WWURL } from "@/url/axios";
import { userNewsServices } from "@/services/newsServices";
import Swal from "sweetalert2";
import ViewNewsList from "./ViewNewsList";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";
import { Input, Select, Textarea } from "../../components/ui/Field";

const AddNews = ({ mode, user_id }) => {
  const initialState = {
    newstitle: "",
    newsthumbnail: null,
    published: "",
    newspara1: "",
    newspara2: "",
    newspara3: "",
    newskeyword: "",
    newsdescription: "",
    newsurl: "",
    type: "",
    alt: "",
    isDraft: false,
  };

  const [createNews, setCreateNews] = useState(initialState);
  const [imageUrls, setImageUrls] = useState({ newsthumbnail: null });
  const [submit, setSubmit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({
    newstitle: "",
    newsthumbnail: "",
    published: "",
    newsurl: "",
    type: "",
  });

  const { postNews, getNewsR, putNews } = userNewsServices();

  useEffect(() => {
    if (mode === "update" && user_id) {
      fetchNewsDetails(user_id);
    }
  }, [mode, user_id]);

  const fetchNewsDetails = async (id) => {
    if (!id) return;
    try {
      const response = await getNewsR(id);
      setCreateNews(response.data);
      setImageUrls({
        newsthumbnail: response.data.imageUrl?.newsthumbnail || null,
      });
    } catch (err) {
      console.error("Failed to fetch News details:", err);
    }
  };

  const handleFileInput = (e) => {
    const field = e.target.name;
    const file = e.target.files?.[0];
    if (!file) return;
    setCreateNews((prev) => ({ ...prev, [field]: file }));
    setImageUrls((prev) => ({
      ...prev,
      [field]: window.URL.createObjectURL(file),
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCreateNews((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const { newstitle, newsthumbnail, published, newsurl, type } = createNews;
    const forbiddenSymbols = /[^a-zA-Z0-9\- ]/;
    const errors = {
      newstitle: newstitle?.trim() ? "" : "Title is required.",
      newsthumbnail: newsthumbnail ? "" : "Thumbnail is required.",
      published: published?.trim() ? "" : "Publish date is required.",
      newsurl: !newsurl?.trim()
        ? "URL slug is required."
        : forbiddenSymbols.test(newsurl)
        ? "Use only letters, numbers, hyphens, or spaces."
        : "",
      type: type ? "" : "Type is required.",
    };
    setFormErrors(errors);
    return Object.values(errors).every((e) => !e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(createNews).forEach(([key, value]) => {
        if (value instanceof File || typeof value === "string") {
          formData.append(key, value);
        }
      });
      formData.append("isDraft", createNews.isDraft ? "true" : "false");

      let response;
      if (createNews.id) {
        formData.append("_id", createNews.id);
        response = await putNews(createNews.id, formData);
      } else {
        response = await postNews(formData);
      }

      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: createNews.isDraft
            ? "Draft saved"
            : createNews.id
            ? "Article updated"
            : "Article published",
          showConfirmButton: false,
          timer: 2500,
        });
        const editId = createNews.id;
        handleReset();
        setSubmit((s) => !s);
        if (editId && mode === "update") fetchNewsDetails(editId);
      } else {
        Swal.fire("Failed", "Failed to add/update news.", "error");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
      Swal.fire({
        icon: "error",
        title: "Failed",
        text:
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setCreateNews(initialState);
    setImageUrls({ newsthumbnail: null });
    setFormErrors({ newstitle: "", newsthumbnail: "", published: "", newsurl: "", type: "" });
  };

  const previewSrc =
    imageUrls.newsthumbnail ||
    (typeof createNews.newsthumbnail === "string" && createNews.newsthumbnail
      ? `${WWURL}${createNews.newsthumbnail}`
      : newsImage);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content / Editorial"
        title={createNews.id ? "Edit News Article" : "News & Blog"}
        description="Publish real estate market insights, press updates, and drafts."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <ImageDropzone
              id="newsthumbnail"
              name="newsthumbnail"
              label="Article Thumbnail"
              required
              src={previewSrc}
              alt="News thumbnail"
              onChange={handleFileInput}
              aspectClass="h-56 w-full"
              hint="Recommended 1200×840px WebP/JPG"
              error={formErrors.newsthumbnail}
            />

            <div className="space-y-4 lg:col-span-2">
              <Input
                label="Headline"
                name="newstitle"
                required
                value={createNews.newstitle || ""}
                onChange={handleChange}
                placeholder="e.g. Dubai Real Estate Hits Record Q4 Growth"
                error={formErrors.newstitle}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Category"
                  name="type"
                  required
                  value={createNews.type || ""}
                  onChange={handleChange}
                  error={formErrors.type}
                >
                  <option value="">Select category</option>
                  <option value="Market Insights">Market Insights</option>
                  <option value="General">General</option>
                  <option value="News">News</option>
                  <option value="Off-Plan">Off-Plan</option>
                </Select>
                <Input
                  label="Publish Date"
                  name="published"
                  required
                  value={createNews.published || ""}
                  onChange={handleChange}
                  placeholder="e.g. Sun 05 Jan 2025"
                  error={formErrors.published}
                />
              </div>

              <Input
                label="SEO URL Slug"
                name="newsurl"
                required
                value={createNews.newsurl || ""}
                onChange={handleChange}
                placeholder="dubai-real-estate-q4-growth"
                hint="Avoid special characters; use hyphens between words."
                error={formErrors.newsurl}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[1, 2, 3].map((num) => (
              <Textarea
                key={`para${num}`}
                label={`Paragraph ${num}`}
                name={`newspara${num}`}
                rows={4}
                value={createNews[`newspara${num}`] || ""}
                onChange={handleChange}
                placeholder={`Write paragraph ${num}...`}
              />
            ))}
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              SEO Metadata
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Meta Keywords"
                name="newskeyword"
                value={createNews.newskeyword || ""}
                onChange={handleChange}
                placeholder="e.g. Dubai property, off-plan, Emaar"
              />
              <Input
                label="Thumbnail Alt Text"
                name="alt"
                value={createNews.alt || ""}
                onChange={handleChange}
                placeholder="Describe the image for SEO & accessibility"
              />
            </div>
            <Textarea
              wrapperClassName="mt-4"
              label="Meta Description"
              name="newsdescription"
              rows={2}
              value={createNews.newsdescription || ""}
              onChange={handleChange}
              placeholder="Short summary displayed in Google search results..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(createNews.isDraft)}
                onChange={(e) =>
                  setCreateNews((prev) => ({ ...prev, isDraft: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Save as draft (hidden from live site)
            </label>

            <div className="flex items-center gap-3">
              <Button type="button" variant="secondary" onClick={handleReset}>
                <MdClear className="text-base" /> Clear
              </Button>
              <Button type="submit" variant="accent" loading={saving}>
                <MdSave className="text-base" />
                {createNews.isDraft
                  ? "Save Draft"
                  : createNews.id
                  ? "Update Article"
                  : "Publish Article"}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Suspense fallback={null}>
        <ViewNewsList
          createNews={createNews}
          setCreateNews={setCreateNews}
          submit={submit}
        />
      </Suspense>
    </div>
  );
};

export default AddNews;
