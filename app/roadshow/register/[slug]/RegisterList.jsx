"use client";

import React, { useEffect, useState } from "react";
import { MdDelete, MdEdit, MdHowToReg } from "react-icons/md";
import { FaFilePdf } from "react-icons/fa6";
import { IoSearch } from "react-icons/io5";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { usePathname, useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { userRoadshowServices } from "@/services/roadshowService";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import Card from "@/app/dashboard/components/ui/Card";
import Badge from "@/app/dashboard/components/ui/Badge";
import { MdArrowBack } from "react-icons/md";

const RegisterList = () => {
  const [registerList, setRegisterList] = useState([]);
  const [searchedList, setSearchedList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const slug = pathname.split("/").pop();

  const { getRoadshowRegister, deleteRegister, updateRegister, getActiveRM } =
    userRoadshowServices();

  const generateSlug = (name) =>
    name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  useEffect(() => {
    getRegisterData();
  }, []);

  useEffect(() => {
    filterList(registerList, searchQuery);
  }, [registerList, searchQuery]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (!searchQuery) getRegisterData();
    }, 30000);
    return () => clearInterval(intervalId);
  }, [searchQuery]);

  const getRegisterData = async () => {
    try {
      const response = await getRoadshowRegister();
      if (response.success) {
        const sortedData = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        const filtered = sortedData.filter(
          (item) => generateSlug(item.eventName) === slug
        );
        setRegisterList(filtered);
      }
    } catch (err) {
      console.error("Error fetching register list:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterList = (list, search) => {
    if (!search) {
      setSearchedList(list);
      return;
    }
    const digitsOnly = search.replace(/\D/g, "");
    setSearchedList(
      list.filter((item) => {
        const matchesRm = item.sourcedRm?.toLowerCase().includes(search);
        const matchesName = item.fullName?.toLowerCase().includes(search);
        const matchesPhone = digitsOnly && item.phone?.replace(/\D/g, "").includes(digitsOnly);
        return matchesRm || matchesName || matchesPhone;
      })
    );
  };

  const handleSearchChange = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchQuery(term);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteRegister(id);
        if (response.success) {
          setRegisterList((prevList) => prevList.filter((item) => item._id !== id));
          Swal.fire("Deleted!", "Your item has been deleted.", "success");
        } else {
          Swal.fire("Failed!", "Failed to delete the item.", "error");
        }
      } catch (err) {
        Swal.fire("Error!", "An error occurred while deleting.", "error");
      }
    }
  };

  const handleEditRm = async (row) => {
    try {
      const rmResponse = await getActiveRM();
      if (!rmResponse.success) {
        Swal.fire("Error", "Could not load the RM list.", "error");
        return;
      }

      const options = rmResponse.data
        .map(
          (rm) =>
            `<option value="${rm.name}" ${
              rm.name === row.sourcedRm ? "selected" : ""
            }>${rm.name}</option>`
        )
        .join("");

      const { value: newRm } = await Swal.fire({
        title: "Change Sourced RM",
        html: `<select id="rm-select" class="swal2-select" style="width:85%">
                 <option value="">Select RM</option>
                 ${options}
               </select>`,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Save",
        preConfirm: () => {
          const val = document.getElementById("rm-select").value;
          if (!val) {
            Swal.showValidationMessage("Please select an RM");
          }
          return val;
        },
      });

      if (!newRm) return;

      const response = await updateRegister(row._id, { sourcedRm: newRm });
      if (response.success) {
        setRegisterList((prev) =>
          prev.map((item) =>
            item._id === row._id ? { ...item, sourcedRm: newRm } : item
          )
        );
        Swal.fire("Updated", "Sourced RM updated successfully.", "success");
      } else {
        Swal.fire("Failed", "Failed to update Sourced RM.", "error");
      }
    } catch (err) {
      console.error("Error updating Sourced RM:", err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text("DNK Real Estate Register List", 14, 10);
    doc.setFontSize(8);
    doc.autoTable({
      startY: 20,
      head: [
        [
          "Event Name",
          "Full Name",
          "Email",
          "Mobile Number",
          "Status",
          "Property Type",
          "Budget",
          "Buying Timeline",
          "Sourced RM",
          "Attened RM",
          "Event Attended Time",
          "Remark",
        ],
      ],
      body: searchedList.map((data) => [
        data.eventName,
        data.fullName,
        data.email,
        data.phone,
        data.status,
        data.type,
        data.budget,
        data.buyingTimeline,
        data.sourcedRm,
        data.attendedRm,
        new Date(data.updatedAt).toLocaleString(undefined, {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        data.remark,
      ]),
    });

    doc.save("register_list.pdf");
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      searchedList.map(
        ({
          eventName,
          fullName,
          email,
          phone,
          status,
          type,
          budget,
          buyingTimeline,
          sourcedRm,
          attendedRm,
          updatedAt,
          remark,
        }) => ({
          "Event Name": eventName,
          "Full Name": fullName,
          "Email ID": email,
          "Mobile Number": phone,
          Status: status,
          "Property Type": type,
          Budget: budget,
          "Buying Timeline": buyingTimeline,
          "Sourced RM": sourcedRm,
          "Attended RM": attendedRm,
          "Event Attended Time": new Date(updatedAt).toLocaleString(undefined, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          }),
          Remark: remark,
        })
      )
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Register List");
    XLSX.writeFile(workbook, "register_list.xlsx");
  };

  const th = "px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap";
  const td = "px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap";

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => router.push("/roadshow")}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <MdArrowBack className="text-sm" /> Back to events
      </button>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-700">
            Events / Attendance
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {registerList[0]?.eventName || "Registrations"}
            </h1>
            <Badge tone="live" dot>
              {searchedList.length} {searchedList.length === 1 ? "attendee" : "attendees"}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Auto-refreshing every 30s when search is empty
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={generatePDF}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
            title="Export PDF"
          >
            <FaFilePdf className="text-sm" /> PDF
          </button>
          <button
            type="button"
            onClick={exportToExcel}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            title="Export Excel"
          >
            <PiMicrosoftExcelLogoFill className="text-sm" /> Excel
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Attendee List
          </h3>
          <div className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-500/10">
            <IoSearch className="shrink-0 text-slate-400" />
            <input
              type="text"
              placeholder="Search client, phone, or RM..."
              className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Loading registrations...</div>
        ) : searchedList.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <MdHowToReg className="text-2xl" />
            </div>
            <p className="text-sm font-semibold text-slate-800">No registrations found</p>
            <p className="text-xs text-slate-500">Try clearing your search filter.</p>
          </div>
        ) : (
          <div className="dnk-admin-scroll overflow-x-auto">
            <table className="w-full min-w-[1200px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70">
                <tr>
                  <th className={th}>Client Name</th>
                  <th className={th}>Email</th>
                  <th className={th}>Mobile</th>
                  <th className={th}>Status</th>
                  <th className={th}>Property Type</th>
                  <th className={th}>Budget</th>
                  <th className={th}>Buying Timeline</th>
                  <th className={th}>Sourced RM</th>
                  <th className={th}>Attended RM</th>
                  <th className={th}>Attended Time</th>
                  <th className={th}>Remark</th>
                  <th className={`${th} text-center`}>Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {searchedList.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className={`${td} font-semibold text-slate-900`}>{data.fullName}</td>
                    <td className={td}>{data.email}</td>
                    <td className={`${td} tabular-nums`}>{data.phone}</td>
                    <td className={td}>
                      {data.status && <Badge tone="info">{data.status}</Badge>}
                    </td>
                    <td className={td}>{data.type}</td>
                    <td className={`${td} font-medium text-slate-900`}>{data.budget}</td>
                    <td className={td}>{data.buyingTimeline}</td>
                    <td className={td}>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-800">{data.sourcedRm}</span>
                        <button
                          type="button"
                          onClick={() => handleEditRm(data)}
                          title="Change Sourced RM"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <MdEdit className="text-sm" />
                        </button>
                      </div>
                    </td>
                    <td className={td}>{data.attendedRm}</td>
                    <td className={`${td} tabular-nums text-slate-500`}>
                      {new Date(data.updatedAt).toLocaleString(undefined, {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className={`${td} max-w-[200px] truncate`} title={data.remark}>
                      {data.remark}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(data._id)}
                        title="Delete"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <MdDelete className="text-base" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default RegisterList;
