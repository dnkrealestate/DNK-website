"use client";

import React, { useEffect, useState } from "react";
import { MdSave, MdClose } from "react-icons/md";
import Swal from "sweetalert2";
import RoadshowList from "./RoadshowList";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Button from "@/app/dashboard/components/ui/Button";
import { Input, Select } from "@/app/dashboard/components/ui/Field";
import { TIMEZONE_OPTIONS } from "@/utils/timezones";

const FIELDS = [
  { name: "name", label: "Roadshow Name", placeholder: "e.g. Dubai Luxury Showcase London" },
  { name: "hotelName", label: "Hotel / Venue Name", placeholder: "e.g. Four Seasons Park Lane" },
  { name: "address", label: "Hotel Address", placeholder: "Full venue street address" },
  { name: "date", label: "Event Date Day 1", placeholder: "e.g. Sat 15 Mar 2025" },
  { name: "date2", label: "Event Date Day 2", placeholder: "e.g. Sun 16 Mar 2025" },
  { name: "place", label: "City / Slug Name", placeholder: "e.g. London" },
];

const CreateRoadshow = (props) => {
  const [saving, setSaving] = useState(false);
  const [submit, setSubmit] = useState(false);

  const initialState = {
    name: "",
    address: "",
    date: "",
    date2: "",
    hotelName: "",
    place: "",
    timezone: "",
  };

  const [addRoadshow, setAddRoadshow] = useState(initialState);
  const { postRoadshow, getRoadshow, putRoadshow } = userRoadshowServices();

  useEffect(() => {
    if (props?.mode === "update" && props?.user_id) {
      fetchRoadshow(props.user_id);
    }
  }, [props?.mode, props?.user_id]);

  const fetchRoadshow = async (id) => {
    try {
      const response = await getRoadshow(id);
      setAddRoadshow({ ...response.data });
    } catch (err) {
      console.error("Failed to fetch roadshow details:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddRoadshow((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setAddRoadshow(initialState);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formdata = new FormData();
      Object.entries(addRoadshow).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formdata.append(key, value);
        }
      });

      const response = addRoadshow?.id
        ? await putRoadshow(addRoadshow.id, formdata)
        : await postRoadshow(formdata);

      if (response?.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: addRoadshow?.id ? "Roadshow updated" : "Roadshow created",
          showConfirmButton: false,
          timer: 2500,
        });
        handleReset();
        setSubmit((prev) => !prev);
      } else {
        Swal.fire("Failed", "Failed to save roadshow.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Failed", "Error while processing roadshow.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations / Events"
        title={addRoadshow?.id ? "Edit Roadshow" : "Create Roadshow"}
        description="Configure event venue, dates, public registration link slug, and live scoreboard timezone."
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FIELDS.map((field) => (
              <Input
                key={field.name}
                label={field.label}
                name={field.name}
                placeholder={field.placeholder}
                value={addRoadshow[field.name] || ""}
                onChange={handleChange}
              />
            ))}

            <Select
              label="Venue Timezone"
              name="timezone"
              value={addRoadshow.timezone || ""}
              onChange={handleChange}
              hint="Powers the live venue clock on /live/[slug]"
            >
              <option value="">Select timezone</option>
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label} ({tz.abbr})
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {addRoadshow?.id && (
              <Button type="button" variant="secondary" onClick={handleReset}>
                <MdClose className="text-base" /> Cancel Edit
              </Button>
            )}
            <Button type="submit" variant="accent" loading={saving}>
              <MdSave className="text-base" />
              {addRoadshow?.id ? "Update Roadshow" : "Create Roadshow"}
            </Button>
          </div>
        </form>
      </Card>

      <RoadshowList
        addRoadshow={addRoadshow}
        setAddRoadshow={setAddRoadshow}
        submit={submit}
      />
    </div>
  );
};

export default CreateRoadshow;
