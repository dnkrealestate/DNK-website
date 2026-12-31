"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MdModeEditOutline, MdDelete, MdOpenInNew, MdLocalOffer } from "react-icons/md";
import { usePathname } from "next/navigation";
import Swal from "sweetalert2";
import { promotionServices } from "@/services/promotionServices";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/Field";
import { TableSkeletonRows } from "../../components/ui/Skeleton";

export const ViewPromotion = ({ setCreatePromotion, submit, params }) => {
  const pathname = usePathname();
  const isManagePage = pathname === "/dashboard/addPromotion";
  const [promotionList, setPromotionList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 30;

  const { getPromotion, deletePromotion } = promotionServices();

  useEffect(() => {
    getData();
  }, [submit]);

  const getData = async () => {
    setLoading(true);
    try {
      const response = await getPromotion();
      if (response.success) {
        const sortedProjects = response.data.sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );
        setPromotionList(sortedProjects);
      }
    } catch (err) {
      console.error("Failed to fetch project list:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (data) => {
    setCreatePromotion({
      id: data._id,
      seoTitle: data.seoTitle,
      projectkeyword: data.projectkeyword,
      projectdescription: data.projectdescription,
      promoUrl: data.promoUrl,
      projectName: data.projectName,
      developer: data.developer,
      developerlogo: data.developerlogo,
      bannerImage: data.bannerImage || "",
      altBannerImage: data.altBannerImage,
      bannerVideo: data.bannerVideo || "",
      altBannerVideo: data.altBannerVideo,
      bannerType: data.bannerType || "image",
      subBanner: data.subBanner || "",
      altSubBanner: data.altSubBanner,
      themeImage: data.themeImage || "",
      altThemeImage: data.altThemeImage,
      themeColor: data.themeColor,
      bannerTitle: data.bannerTitle,
      subHead: data.subHead,
      subParagraph: data.subParagraph,
      handover: data.handover,
      paymentPlanMain: data.paymentPlanMain,
      startingPrice: data.startingPrice,
      location: data.location,
      homeSecondHead: data.homeSecondHead,
      homeSecondSubHead: data.homeSecondSubHead,
      aboutBannerTitle: data.aboutBannerTitle,
      aboutImg1: data.aboutImg1 || "",
      altAboutImage01: data.altAboutImage01,
      about01: data.about01,
      aboutImg2: data.aboutImg2 || "",
      altAboutImage02: data.altAboutImage02,
      about02: data.about02,
      seoTitleAbout: data.seoTitleAbout,
      projectkeywordAbout: data.projectkeywordAbout,
      projectdescriptionAbout: data.projectdescriptionAbout,
      floorPlansBannerTitle: data.floorPlansBannerTitle || "",
      floorPlans: data.floorPlans || [],
      floorPlanSectionTitle: data.floorPlanSectionTitle || "",
      floorPlanCommonDescription: data.floorPlanCommonDescription || "",
      seoTitleFloorPlans: data.seoTitleFloorPlans,
      projectkeywordFloorPlans: data.projectkeywordFloorPlans,
      projectdescriptionFloorPlans: data.projectdescriptionFloorPlans,
      masterPlanBannerTitle: data.masterPlanBannerTitle || "",
      masterPlanTitle: data.masterPlanTitle,
      masterPlanSubTitle: data.masterPlanSubTitle,
      masterPlanImage: data.masterPlanImage || "",
      altMasterPlanImage: data.altMasterPlanImage,
      masterPlanDescription: data.masterPlanDescription,
      seoTitleMasterPlan: data.seoTitleMasterPlan,
      projectkeywordMasterPlan: data.projectkeywordMasterPlan,
      projectdescriptionMasterPlan: data.projectdescriptionMasterPlan,
      paymentPlanBannerTitle: data.paymentPlanBannerTitle || "",
      paymentPlanTitle: data.paymentPlanTitle,
      paymentPlanSubTitle: data.paymentPlanSubTitle,
      paymentPlan: data.paymentPlan || [],
      tableColumn1: data.tableColumn1,
      tableColumn2: data.tableColumn2,
      tableColumn3: data.tableColumn3,
      paymentPlanDetailDescription: data.paymentPlanDetailDescription || "",
      seoTitlePaymentPlan: data.seoTitlePaymentPlan,
      projectkeywordPaymentPlan: data.projectkeywordPaymentPlan,
      projectdescriptionPaymentPlan: data.projectdescriptionPaymentPlan,
      amenitiesSectionTitle: data.amenitiesSectionTitle,
      amenitiesSectionSubTitle: data.amenitiesSectionSubTitle,
      amenitiesBannerTitle: data.amenitiesBannerTitle,
      amenitieImage1: data.amenitieImage1 || "",
      altAmenitieImage1: data.altAmenitieImage1,
      amenitieImage2: data.amenitieImage2 || "",
      altAmenitieImage2: data.altAmenitieImage2,
      amenitieImage3: data.amenitieImage3 || "",
      altAmenitieImage3: data.altAmenitieImage3,
      amenitieImage4: data.amenitieImage4 || "",
      altAmenitieImage4: data.altAmenitieImage4,
      amenitieImage5: data.amenitieImage5 || "",
      altAmenitieImage5: data.altAmenitieImage5,
      amenitieDetailDescription: data.amenitieDetailDescription || "",
      seoTitleAmenities: data.seoTitleAmenities,
      projectkeywordAmenities: data.projectkeywordAmenities,
      projectdescriptionAmenities: data.projectdescriptionAmenities,
      contactBannerTitle: data.contactBannerTitle,
      contactBannerSubTitle: data.contactBannerSubTitle,
      seoTitleContact: data.seoTitleContact,
      projectkeywordContact: data.projectkeywordContact,
      projectdescriptionContact: data.projectdescriptionContact,
      popupBannerImage: data.popupBannerImage || "",
      altPopupBannerImage: data.altPopupBannerImage,
      brochureImage: data.brochureImage || "",
      altBrochureImage: data.altBrochureImage,
      brochureSectionTitle: data.brochureSectionTitle || "",
      brochureSectionSubTitle: data.brochureSectionSubTitle || "",
      brochureSectionBgColor: data.brochureSectionBgColor || "",
      footerBannerImage: data.footerBannerImage || "",
      altFooterBannerImage: data.altFooterBannerImage || "",
      footerBannerTitle: data.footerBannerTitle || "",
      footerBannerSubTitle: data.footerBannerSubTitle || "",
      footerBannerBtnName: data.footerBannerBtnName || "",
      faqTitle: data.faqTitle || "",
      q1: data.q1 || "",
      a1: data.a1 || "",
      q2: data.q2 || "",
      a2: data.a2 || "",
      q3: data.q3 || "",
      a3: data.a3 || "",
      q4: data.q4 || "",
      a4: data.a4 || "",
      q5: data.q5 || "",
      a5: data.a5 || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete this promotion?",
      text: `"${name || "This promotion"}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete it!",
    });

    if (!result.isConfirmed) return;
    try {
      const response = await deletePromotion(id);
      if (response.sucess) {
        setPromotionList((prev) => prev.filter((item) => item._id !== id));
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Promotion deleted",
          showConfirmButton: false,
          timer: 2200,
        });
      } else {
        Swal.fire("Failed", response.message || "Failed to delete.", "error");
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text:
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Something went wrong. Please try again.",
      });
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return promotionList
      .filter((data) => (params === "allProject" || !params ? true : data.status === params))
      .filter(
        (data) =>
          !q ||
          (data.projectName || "").toLowerCase().includes(q) ||
          (data.developer || "").toLowerCase().includes(q)
      );
  }, [promotionList, params, searchTerm]);

  const offset = currentPage * itemsPerPage;
  const currentItems = filtered.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(filtered.length / itemsPerPage);

  return (
    <div className="mt-8">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Active Promotions{" "}
            <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {filtered.length}
            </span>
          </h3>
          <SearchInput
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(0);
            }}
            placeholder="Search promotion or developer..."
          />
        </div>

        <div className="dnk-admin-scroll overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Project Name</th>
                <th className="px-5 py-3">Developer</th>
                {isManagePage && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <TableSkeletonRows cols={isManagePage ? 3 : 2} rows={5} />
              ) : currentItems.length > 0 ? (
                currentItems.map((data) => (
                  <tr key={data._id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {data.promoUrl ? (
                        <a
                          href={`/promotion/${data.promoUrl.replace(/\s+/g, "-").toLowerCase()}`}
                          className="inline-flex items-center gap-1.5 text-teal-700 hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {data.projectName || "—"}
                          <MdOpenInNew className="text-xs" />
                        </a>
                      ) : (
                        data.projectName || "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {data.developer || "—"}
                    </td>
                    {isManagePage && (
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(data)}
                            title="Edit promotion"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
                          >
                            <MdModeEditOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(data._id, data.projectName)}
                            title="Delete promotion"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <MdDelete className="text-base" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isManagePage ? 3 : 2}>
                    <EmptyState
                      icon={MdLocalOffer}
                      title="No promotions found"
                      description="Create a promotion microsite using the tabs above."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination
        pageCount={pageCount}
        forcePage={currentPage}
        onPageChange={({ selected }) => setCurrentPage(selected)}
      />
    </div>
  );
};

export default ViewPromotion;
