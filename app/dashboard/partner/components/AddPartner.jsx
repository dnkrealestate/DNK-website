"use client";

import React, { Suspense, useEffect, useState } from "react";
import { MdSave, MdClear } from "react-icons/md";
import addLogo from "@/public/assets/icons/addlogo.webp";
import { userPartnerServices } from "@/services/partnerServices";
import Swal from "sweetalert2";
import ViewPartner from "./ViewPartner";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";
import { Input, Textarea } from "../../components/ui/Field";

const AddPartner = (props) => {
  const initialState = {
    partnername: "",
    image: null,
    partnerdescription: "",
  };

  const [addPartner, setAddPartner] = useState(initialState);
  const [imageUrl, setImageUrl] = useState({ image: null });
  const [submit, setSubmit] = useState(false);
  const [saving, setSaving] = useState(false);

  const { postPartner, getPartnerR, putPartner } = userPartnerServices();

  useEffect(() => {
    if (props.mode === "update" && props.user_id) {
      fetchPartner(props.user_id);
    }
  }, [props.mode, props.user_id]);

  const fetchPartner = async (id) => {
    try {
      const response = await getPartnerR(id);
      const partnerData = response.data;
      setAddPartner(partnerData);
      setImageUrl({
        image: partnerData.imageUrl ? WWURL + partnerData.imageUrl : null,
      });
    } catch (err) {
      console.error("Failed to fetch partner details:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddPartner((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileInput = (e) => {
    const field = e.target.name;
    const file = e.target.files?.[0];
    if (!file) return;
    setAddPartner((prev) => ({ ...prev, [field]: file }));
    setImageUrl((prev) => ({
      ...prev,
      [field]: window.URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!addPartner.partnername?.trim()) {
      Swal.fire("Missing name", "Please enter the developer name.", "warning");
      return;
    }

    setSaving(true);
    try {
      const submitData = {
        ...addPartner,
        partnername: addPartner.partnername?.replace(/\s+/g, "-"),
      };

      const formdata = new FormData();
      for (const [key, value] of Object.entries(submitData)) {
        if (value instanceof File || typeof value === "string") {
          formdata.append(key, value);
        }
      }

      let response;
      if (addPartner.id) {
        response = await putPartner(addPartner.id, formdata);
      } else {
        if (!submitData.image || !(submitData.image instanceof File)) {
          Swal.fire("Missing logo", "Please upload a partner logo.", "warning");
          setSaving(false);
          return;
        }
        response = await postPartner(formdata);
      }

      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: addPartner.id ? "Developer updated" : "Developer added",
          showConfirmButton: false,
          timer: 2500,
        });
        const editId = addPartner.id;
        handleReset();
        setSubmit((s) => !s);
        if (editId && props.mode === "update") fetchPartner(editId);
      } else {
        Swal.fire("Failed", "Failed to save developer.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err?.response?.data?.message || "Failed to submit developer details.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setAddPartner(initialState);
    setImageUrl({ image: null });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People / Partners"
        title={addPartner.id ? "Edit Developer" : "Developers & Partners"}
        description="Manage partner developer logos, slugs, and landing descriptions."
      />

      <Card className="p-6">
        <form method="POST" encType="multipart/form-data" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <ImageDropzone
              id="image"
              name="image"
              label="Developer Logo"
              src={imageUrl?.image || addLogo}
              alt="Partner logo"
              onChange={handleFileInput}
              aspectClass="h-40 w-full"
              imgClassName="object-contain p-4"
              darkBg
              hint="PNG/WebP with transparent background works best"
            />
            <div className="space-y-4 md:col-span-2">
              <Input
                label="Developer Name"
                name="partnername"
                required
                value={addPartner.partnername || ""}
                onChange={handleChange}
                placeholder="e.g. Emaar Properties"
                hint="Spaces are automatically converted to hyphens in the URL slug."
              />
              <Textarea
                label="Developer Description"
                name="partnerdescription"
                rows={4}
                value={addPartner.partnerdescription || ""}
                onChange={handleChange}
                placeholder="Short overview shown on the developer landing page..."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={handleReset}>
              <MdClear className="text-base" /> Clear
            </Button>
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {addPartner.id ? "Update Developer" : "Add Developer"}
            </Button>
          </div>
        </form>
      </Card>

      <Suspense fallback={null}>
        <ViewPartner
          addPartner={addPartner}
          setAddPartner={setAddPartner}
          setImageUrl={setImageUrl}
          submit={submit}
          params={props.params || "active"}
        />
      </Suspense>
    </div>
  );
};

export default AddPartner;
