"use client";

import React, { useEffect, useState } from "react";
import { MdSave, MdClose } from "react-icons/md";
import Swal from "sweetalert2";
import { userRoadshowServices } from "@/services/roadshowService";
import SourceRMList from "./SourceRMList";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Button from "@/app/dashboard/components/ui/Button";
import { Input } from "@/app/dashboard/components/ui/Field";

const AddSourceRM = (props) => {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submit, setSubmit] = useState(false);

  const initialState = { name: "", email: "" };
  const [addSourceRM, setAddSourceRM] = useState(initialState);

  const { postSourceRM, getSourceRM, updateSourceRM } = userRoadshowServices();

  useEffect(() => {
    if (props?.mode === "update" && props?.user_id) {
      fetchSourceRM(props.user_id);
    }
  }, [props?.mode, props?.user_id]);

  const fetchSourceRM = async (id) => {
    try {
      const response = await getSourceRM(id);
      setAddSourceRM({ ...response.data });
    } catch (err) {
      console.error("Failed to fetch source RM details:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddSourceRM((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleReset = () => {
    setAddSourceRM(initialState);
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    if (!addSourceRM.name?.trim()) newErrors.name = "Name is required";
    if (!addSourceRM.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(addSourceRM.email.trim())) {
      newErrors.email = "Enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const formdata = new FormData();
      Object.entries(addSourceRM).forEach(([key, value]) => {
        if (value !== null && value !== undefined) formdata.append(key, value);
      });

      const response = addSourceRM?.id
        ? await updateSourceRM(addSourceRM.id, formdata)
        : await postSourceRM(formdata);

      if (response?.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: addSourceRM?.id ? "Source RM updated" : "Source RM added",
          showConfirmButton: false,
          timer: 2500,
        });
        handleReset();
        setSubmit((prev) => !prev);
      } else {
        Swal.fire("Failed", "Failed to save source RM.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Failed", "Error while processing source RM.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations / Attribution"
        title={addSourceRM?.id ? "Edit Source RM" : "Source RMs"}
        description="Manage relationship managers who can be credited as lead sources at events."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Source RM Name"
              required
              name="name"
              placeholder="e.g. Sarah Ahmed"
              value={addSourceRM.name || ""}
              onChange={handleChange}
              error={errors.name}
            />

            <Input
              label="Email Address"
              required
              name="email"
              type="email"
              placeholder="sarah@dnkre.com"
              value={addSourceRM.email || ""}
              onChange={handleChange}
              error={errors.email}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {addSourceRM?.id && (
              <Button type="button" variant="secondary" onClick={handleReset}>
                <MdClose className="text-base" /> Cancel Edit
              </Button>
            )}
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {addSourceRM?.id ? "Update Source RM" : "Add Source RM"}
            </Button>
          </div>
        </form>
      </Card>

      <SourceRMList
        addSourceRM={addSourceRM}
        setAddSourceRM={setAddSourceRM}
        submit={submit}
      />
    </div>
  );
};

export default AddSourceRM;
