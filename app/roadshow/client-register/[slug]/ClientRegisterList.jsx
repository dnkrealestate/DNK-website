"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  MdDelete,
  MdEdit,
  MdHowToReg,
  MdArrowBack,
  MdEditNote,
  MdArrowUpward,
  MdArrowDownward,
  MdUnfoldMore,
} from "react-icons/md";
import { IoSearch, IoLogoWhatsapp, IoClose } from "react-icons/io5";
import { FaFilePdf } from "react-icons/fa6";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import html2canvas from "html2canvas";
import { userRoadshowServices } from "@/services/roadshowService";
import { useInvitationTemplateServices } from "@/services/invitationTemplateServices";
import Card from "@/app/dashboard/components/ui/Card";
import InvitationTemplateEditor from "./InvitationTemplateEditor";
import InvitationPoster, { resolveInvitationTemplate, substituteTokens } from "./InvitationPoster";

function preloadImage(url) {
  return new Promise((resolve) => {
    if (!url) return resolve();
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

const ClientRegisterList = () => {
  const [registerList, setRegisterList] = useState([]);
  const [searchedList, setSearchedList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  // attendDate/attendTime are picked from a small fixed set of options per
  // event (e.g. "13th-Apr-2025", "12pm-1pm") — not free dates/times — so the
  // filter is an exact-match dropdown built from whatever values are
  // actually present, rather than a date/time picker.
  const [filterDate, setFilterDate] = useState("");
  const [filterTime, setFilterTime] = useState("");
  // Click the Date or Time column header to sort chronologically — date is
  // always the primary key with time as the tiebreaker within the same date,
  // since sorting by time alone would scramble rows across different dates.
  const [sorted, setSorted] = useState(false);
  const [sortDirection, setSortDirection] = useState("asc"); // "asc" | "desc"
  const [loading, setLoading] = useState(true);
  const [showInvitationEditor, setShowInvitationEditor] = useState(false);
  const [sharingClientId, setSharingClientId] = useState(null);
  const [captureData, setCaptureData] = useState(null);
  const pathname = usePathname();
  const router = useRouter();
  const slug = pathname.split("/").pop();
  const eventplace = registerList[0]?.eventplace || slug;
  const captureRef = useRef(null);
  const captureResolveRef = useRef(null);

  const { getClientRegister, deleteClentRegister, updateClientRegister, getActiveRM } =
    userRoadshowServices();
  const { getInvitationTemplate } = useInvitationTemplateServices();

  const generateSlug = (name) =>
    name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  useEffect(() => {
    getClientRegisterData();
  }, []);

  useEffect(() => {
    filterList(registerList, searchQuery, filterDate, filterTime, sorted, sortDirection);
  }, [registerList, searchQuery, filterDate, filterTime, sorted, sortDirection]);

  // Sorts "2pm-3pm" style slots chronologically by their start hour, so the
  // time dropdown/sort reads top-to-bottom in order instead of insertion order.
  const parseSlotStartMinutes = (slot) => {
    const match = slot?.match(/^(\d{1,2})(am|pm)/i);
    if (!match) return Number.MAX_SAFE_INTEGER;
    let hour = parseInt(match[1], 10);
    const period = match[2].toLowerCase();
    if (period === "pm" && hour !== 12) hour += 12;
    if (period === "am" && hour === 12) hour = 0;
    return hour * 60;
  };

  const MONTH_INDEX = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11,
  };

  // attendDate is a free-text field the admin types per event, so its format
  // isn't consistent — seen so far: "13th-Apr-2025", "11th-Jan" (no year),
  // "SUN 26th July" (day-of-week prefix, full month name, space-separated).
  // Strip any leading day-of-week name, then pull out day/month/year from
  // whatever's left so it sorts chronologically instead of alphabetically.
  const parseAttendDateValue = (attendDate) => {
    if (!attendDate) return Number.MAX_SAFE_INTEGER;
    const cleaned = attendDate.replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*[\s,-]+/i, "").trim();
    const match = cleaned.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s-]+([A-Za-z]+)(?:[\s-]+(\d{4}))?/i);
    if (!match) return Number.MAX_SAFE_INTEGER;
    const day = parseInt(match[1], 10);
    const month = MONTH_INDEX[match[2].toLowerCase()];
    if (month === undefined) return Number.MAX_SAFE_INTEGER;
    const year = match[3] ? parseInt(match[3], 10) : 0;
    return year * 372 + month * 31 + day; // coarse but correctly orderable
  };

  const availableDates = Array.from(
    new Set(registerList.map((item) => item.attendDate).filter(Boolean))
  );
  const availableTimes = Array.from(
    new Set(registerList.map((item) => item.attendTime).filter(Boolean))
  ).sort((a, b) => parseSlotStartMinutes(a) - parseSlotStartMinutes(b));

  // Renders the hidden poster node with the requested template + tokens, waits
  // for its images to actually load, then rasterizes it with html2canvas —
  // this is what turns the template into a real shareable PNG per client.
  useEffect(() => {
    if (!captureData) return;

    const run = async () => {
      try {
        await Promise.all([
          preloadImage(captureData.backgroundImageUrl),
          ...captureData.blocks
            .filter((b) => b.type === "image" && b.imageUrl)
            .map((b) => preloadImage(b.imageUrl)),
        ]);
        // Let the browser paint the freshly-loaded images before capturing.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

        const node = captureRef.current;
        if (!node) throw new Error("Capture node not ready");

        const canvas = await html2canvas(node, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#0B0E14",
        });
        canvas.toBlob((blob) => {
          captureResolveRef.current?.(blob);
        }, "image/png");
      } catch (err) {
        console.error("Failed to capture invitation image:", err);
        captureResolveRef.current?.(null);
      } finally {
        setCaptureData(null);
      }
    };
    run();
  }, [captureData]);

  const capturePosterImage = (backgroundImageUrl, blocks, tokens, width, height) => {
    return new Promise((resolve) => {
      captureResolveRef.current = resolve;
      setCaptureData({ backgroundImageUrl, blocks, tokens, width, height });
    });
  };

  const getClientRegisterData = async () => {
    try {
      const response = await getClientRegister();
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

  const filterList = (list, search, date, time, sorted, sortDirection) => {
    const digitsOnly = search.replace(/\D/g, "");

    const filtered = list.filter((item) => {
      if (search) {
        const matchesRm = item.sourcedRm?.toLowerCase().includes(search);
        const matchesName = item.fullName?.toLowerCase().includes(search);
        const matchesPhone = digitsOnly && item.phone?.replace(/\D/g, "").includes(digitsOnly);
        if (!matchesRm && !matchesName && !matchesPhone) return false;
      }

      if (date && item.attendDate !== date) return false;
      if (time && item.attendTime !== time) return false;

      return true;
    });

    if (sorted) {
      const dir = sortDirection === "desc" ? -1 : 1;
      filtered.sort((a, b) => {
        const dateDiff = parseAttendDateValue(a.attendDate) - parseAttendDateValue(b.attendDate);
        if (dateDiff !== 0) return dateDiff * dir;
        return (parseSlotStartMinutes(a.attendTime) - parseSlotStartMinutes(b.attendTime)) * dir;
      });
    }

    setSearchedList(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value.toLowerCase());
  };

  // Date is always the primary sort key with time as the tiebreaker — either
  // header triggers the same chronological sort, since sorting by time alone
  // while ignoring date wouldn't make sense.
  const handleSort = () => {
    if (!sorted) {
      setSorted(true);
      setSortDirection("asc");
    } else {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    }
  };

  const SortIcon = () => {
    if (!sorted) return <MdUnfoldMore className="inline text-[#C4CAD4]" />;
    return sortDirection === "asc" ? (
      <MdArrowUpward className="inline text-[#0F2C45]" />
    ) : (
      <MdArrowDownward className="inline text-[#0F2C45]" />
    );
  };

  const hasActiveFilters = Boolean(filterDate || filterTime);
  const clearFilters = () => {
    setFilterDate("");
    setFilterTime("");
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
        const response = await deleteClentRegister(id);
        if (response.success) {
          setRegisterList((prevList) => prevList.filter((item) => item._id !== id));
          Swal.fire("Deleted!", "Your item has been deleted.", "success");
        } else {
          Swal.fire("Failed!", "Failed to delete the item.", "error");
        }
      } catch (err) {
        Swal.fire("Error!", "An error occurred while deleting.", "error");
        console.error("Error delete:", err);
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

      const response = await updateClientRegister(row._id, { sourcedRm: newRm });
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

  const handleShareInvitation = async (row) => {
    setSharingClientId(row._id);
    try {
      const response = await getInvitationTemplate(eventplace);
      if (!response.success || !response.data) {
        Swal.fire(
          "No invitation set up",
          "Click 'Customize Invitation' first to design one for this event.",
          "info"
        );
        return;
      }

      const tokens = {
        name: row.fullName || "there",
        date: row.attendDate || "",
        time: row.attendTime || "",
        eventName: row.eventName || "DNK Real Estate",
      };
      const resolved = resolveInvitationTemplate(response.data);
      const caption = substituteTokens(
        response.data.whatsappMessage ||
          "Hi {{name}}, you're invited to our {{eventName}} event on {{date}} at {{time}}!",
        tokens
      );

      const blob = await capturePosterImage(
        resolved.backgroundImageUrl,
        resolved.blocks,
        tokens,
        resolved.posterWidth,
        resolved.posterHeight
      );
      if (!blob) {
        Swal.fire("Error", "Could not generate the invitation image. Please try again.", "error");
        return;
      }

      const fileName = `invitation-${(row.fullName || "client").replace(/\s+/g, "-").toLowerCase()}.png`;
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: caption });
          return;
        } catch (err) {
          if (err?.name === "AbortError") return; // user cancelled the share sheet
          console.error("navigator.share failed, falling back to download:", err);
        }
      }

      // Desktop (or unsupported browsers): download the image, then open
      // WhatsApp with the caption pre-filled so it's one attach away.
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Invitation image downloaded — attach it in the WhatsApp chat that just opened",
        showConfirmButton: false,
        timer: 4000,
      });

      // No stored number (or the admin just wants to pick a recipient
      // manually) — wa.me with no number opens WhatsApp's own contact
      // picker instead of a specific chat.
      const phoneDigits = (row.phone || "").replace(/\D/g, "");
      const waUrl = phoneDigits
        ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(caption)}`
        : `https://wa.me/?text=${encodeURIComponent(caption)}`;
      window.open(waUrl, "_blank");
    } catch (err) {
      console.error("Error sharing invitation:", err);
      Swal.fire("Error", "Something went wrong while preparing the invitation.", "error");
    } finally {
      setSharingClientId(null);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    doc.text("DNK Real Estate Client Register List", 14, 10);
    doc.setFontSize(8);
    doc.autoTable({
      startY: 20,
      head: [
        ["Sourced RM", "Event Name", "Client Name", "Email", "Mobile Number", "Date", "Time", "Budget"],
      ],
      body: searchedList.map((data) => [
        data.sourcedRm,
        data.eventName,
        data.fullName,
        data.email,
        data.phone,
        data.attendDate,
        data.attendTime,
        data.budget || "N/A",
      ]),
    });
    doc.save("register_list.pdf");
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      searchedList.map(
        ({ sourcedRm, eventName, fullName, email, phone, attendDate, attendTime, budget }) => ({
          "Sourced RM": sourcedRm,
          "Event Name": eventName,
          "Full Name": fullName,
          Email: email,
          "Mobile Number": phone,
          Date: attendDate,
          Time: attendTime,
          Budget: budget || "N/A",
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
        onClick={() => router.push("/roadshow/client-register")}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <MdArrowBack className="text-sm" /> Back to events
      </button>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-700">
            Events / Self-Registrations
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {registerList[0]?.eventName || "Client Registrations"}
            </h1>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              {searchedList.length} client{searchedList.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInvitationEditor(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
            title="Customize WhatsApp Invitation"
          >
            <MdEditNote className="text-base" /> Customize Invitation
          </button>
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
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-500/10 sm:max-w-xs sm:flex-1">
            <IoSearch className="shrink-0 text-slate-400" />
            <input
              type="text"
              placeholder="Search client, phone, or Sourced RM..."
              className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Date
            </label>
            <select
              className="bg-transparent text-xs font-medium text-slate-800 outline-none"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            >
              <option value="">All dates</option>
              {availableDates.map((date) => (
                <option key={date} value={date}>
                  {date}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Time
            </label>
            <select
              className="bg-transparent text-xs font-medium text-slate-800 outline-none"
              value={filterTime}
              onChange={(e) => setFilterTime(e.target.value)}
            >
              <option value="">All times</option>
              {availableTimes.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <IoClose /> Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Loading clients...</div>
        ) : searchedList.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <MdHowToReg className="text-2xl" />
            </div>
            <p className="text-sm font-semibold text-slate-800">No registrations found</p>
            <p className="text-xs text-slate-500">Try clearing your filters or search query.</p>
          </div>
        ) : (
          <div className="dnk-admin-scroll overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70">
                <tr>
                  <th className={th}>Sourced RM</th>
                  <th className={th}>Client Name</th>
                  <th className={th}>Email</th>
                  <th className={th}>Mobile</th>
                  <th className={`${th} cursor-pointer select-none hover:text-slate-900`} onClick={handleSort}>
                    Date <SortIcon />
                  </th>
                  <th className={`${th} cursor-pointer select-none hover:text-slate-900`} onClick={handleSort}>
                    Time <SortIcon />
                  </th>
                  <th className={th}>Budget</th>
                  <th className={`${th} text-center`}>Invite</th>
                  <th className={`${th} text-center`}>Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {searchedList.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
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
                    <td className={`${td} font-semibold text-slate-900`}>{data.fullName}</td>
                    <td className={td}>{data.email}</td>
                    <td className={`${td} tabular-nums`}>{data.phone}</td>
                    <td className={`${td} font-medium text-slate-800`}>{data.attendDate}</td>
                    <td className={`${td} text-slate-500`}>{data.attendTime}</td>
                    <td className={`${td} font-medium text-slate-900`}>{data.budget || "N/A"}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleShareInvitation(data)}
                        disabled={sharingClientId === data._id}
                        title="Share via WhatsApp"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-emerald-500 transition-colors hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50"
                      >
                        {sharingClientId === data._id ? (
                          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
                        ) : (
                          <IoLogoWhatsapp className="text-lg" />
                        )}
                      </button>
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

      {showInvitationEditor && (
        <InvitationTemplateEditor
          eventplace={eventplace}
          onClose={() => setShowInvitationEditor(false)}
        />
      )}

      {/* Off-screen render used only to rasterize the per-client invitation
          image via html2canvas — rendered at the template's real pixel size
          so the exported image matches the editor preview exactly, never
          visible to the user. */}
      {captureData && (
        <div style={{ position: "fixed", left: "-9999px", top: 0 }}>
          <InvitationPoster
            ref={captureRef}
            backgroundImageUrl={captureData.backgroundImageUrl}
            blocks={captureData.blocks}
            tokens={captureData.tokens}
            width={captureData.width}
            height={captureData.height}
          />
        </div>
      )}
    </div>
  );
};

export default ClientRegisterList;
