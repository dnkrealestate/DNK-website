"use client";

import React, { Suspense, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { MdSave, MdClear } from "react-icons/md";
import TeamViewList from "./TeamViewList";
import userProfile from "@/public/assets/icons/userprofile.webp";
import userProfileCover from "@/public/assets/icons/userprofilecover.webp";
import { userTeamServices } from "@/services/teamServices";
import { WWURL } from "@/url/axios";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import ImageDropzone from "../../components/ui/ImageDropzone";
import { Input, Select, Textarea } from "../../components/ui/Field";

export default function AddTeam({ mode = "create", user_id = null }) {
  const initialState = {
    image: null,
    sliderimg: null,
    name: "",
    position: "",
    experience: "",
    specialization: "",
    language: "",
    email: "",
    phone: "",
    department: "",
    aboutpara1: "",
    aboutpara2: "",
    aboutpara3: "",
    ordernumber: "",
  };

  const [createTeam, setCreateTeam] = useState(initialState);
  const [imageUrl, setImageUrl] = useState({ image: null, sliderimg: null });
  const [submit, setSubmit] = useState(false);
  const [saving, setSaving] = useState(false);

  const { postTeamList, putTeamList, getTeamListR } = userTeamServices();

  useEffect(() => {
    if (mode === "update" && user_id) {
      fetchTeamDetails(user_id);
    }
  }, [mode, user_id]);

  const fetchTeamDetails = async (id) => {
    try {
      const response = await getTeamListR(id);
      const teamData = response.data;
      setCreateTeam(teamData);
      setImageUrl({
        image: teamData.image ? WWURL + teamData.image : null,
        sliderimg: teamData.sliderimg ? WWURL + teamData.sliderimg : null,
      });
    } catch (err) {
      console.error("Failed to fetch team details:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCreateTeam((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileInput = (e) => {
    const { name } = e.target;
    const file = e.target.files?.[0];
    if (!file) return;
    setCreateTeam((prev) => ({ ...prev, [name]: file }));
    setImageUrl((prev) => ({
      ...prev,
      [name]: window.URL.createObjectURL(file),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!createTeam.name?.trim()) {
      Swal.fire("Missing name", "Please enter the team member's full name.", "warning");
      return;
    }

    setSaving(true);
    try {
      const formdata = new FormData();
      for (const [key, value] of Object.entries(createTeam)) {
        if (value instanceof File) {
          formdata.append(key, value);
        } else if (typeof value === "string") {
          formdata.append(key, value);
        } else if (typeof value === "number") {
          formdata.append(key, String(value));
        }
      }

      let response;
      if (createTeam.id) {
        formdata.append("_id", createTeam.id);
        response = await putTeamList(createTeam.id, formdata);
      } else {
        response = await postTeamList(formdata);
      }

      if (response.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: createTeam.id ? "Member updated" : "Member added",
          showConfirmButton: false,
          timer: 2500,
        });
        const wasEditId = createTeam.id;
        handleReset();
        setSubmit((s) => !s);
        if (wasEditId && mode === "update") fetchTeamDetails(wasEditId);
      } else {
        Swal.fire("Failed", response.message || "Failed to save team member.", "error");
      }
    } catch (err) {
      Swal.fire("Error", err?.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setCreateTeam(initialState);
    setImageUrl({ image: null, sliderimg: null });
  };

  const profileSrc =
    imageUrl.image || (typeof createTeam.image === "string" && createTeam.image ? WWURL + createTeam.image : userProfile);
  const sliderSrc =
    imageUrl.sliderimg || (typeof createTeam.sliderimg === "string" && createTeam.sliderimg ? WWURL + createTeam.sliderimg : userProfileCover);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People / Team Management"
        title={createTeam.id ? "Edit Team Member" : "Add Team Member"}
        description="Create or edit team advisor profiles, ordering, and bios."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:max-w-lg">
            <ImageDropzone
              id="image"
              name="image"
              label="Portrait Photo"
              src={profileSrc}
              alt="Member portrait"
              onChange={handleFileInput}
              aspectClass="h-64 w-full"
              hint="Click to upload profile photo"
            />
            <ImageDropzone
              id="sliderimg"
              name="sliderimg"
              label="Cover / Slider Photo"
              src={sliderSrc}
              alt="Member slider photo"
              onChange={handleFileInput}
              aspectClass="h-64 w-full"
              hint="Click to upload slider photo"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Order Number"
              name="ordernumber"
              value={createTeam.ordernumber ?? ""}
              onChange={handleChange}
              placeholder="e.g. 1"
            />
            <Input
              label="Full Name"
              name="name"
              required
              value={createTeam.name || ""}
              onChange={handleChange}
              placeholder="Full name"
            />
            <Input
              label="Position"
              name="position"
              value={createTeam.position || ""}
              onChange={handleChange}
              placeholder="e.g. Senior Property Advisor"
            />
            <Input
              label="Years of Experience"
              name="experience"
              value={createTeam.experience || ""}
              onChange={handleChange}
              placeholder="e.g. 7 years"
            />
            <Input
              label="Specialization"
              name="specialization"
              value={createTeam.specialization || ""}
              onChange={handleChange}
              placeholder="e.g. Off-Plan Luxury"
            />
            <Input
              label="Languages"
              name="language"
              value={createTeam.language || ""}
              onChange={handleChange}
              placeholder="e.g. English, Arabic"
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={createTeam.email || ""}
              onChange={handleChange}
              placeholder="name@dnkre.com"
            />
            <Input
              label="Phone Number"
              name="phone"
              value={createTeam.phone || ""}
              onChange={handleChange}
              placeholder="+971 50 000 0000"
            />
            <Select
              label="Department"
              name="department"
              value={createTeam.department || ""}
              onChange={handleChange}
            >
              <option value="">Select department</option>
              <option value="management">Management</option>
              <option value="hr">HR Department</option>
              <option value="marketing">Marketing Department</option>
              <option value="Sales">Sales Department</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {["aboutpara1", "aboutpara2", "aboutpara3"].map((para, index) => (
              <Textarea
                key={para}
                label={`About Paragraph ${index + 1}`}
                name={para}
                rows={4}
                value={createTeam[para] || ""}
                onChange={handleChange}
                placeholder={`Bio paragraph ${index + 1}`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Button type="button" variant="secondary" onClick={handleReset}>
              <MdClear className="text-base" /> Clear
            </Button>
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {createTeam.id ? "Update Member" : "Save Member"}
            </Button>
          </div>
        </form>
      </Card>

      <Suspense fallback={null}>
        <TeamViewList {...{ createTeam, setCreateTeam, submit }} />
      </Suspense>
    </div>
  );
}
