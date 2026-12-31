"use client";

import ReactPaginate from "react-paginate";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

export default function Pagination({ pageCount, onPageChange, forcePage }) {
  if (!pageCount || pageCount <= 1) return null;
  return (
    <div className="mt-5 flex justify-center">
      <ReactPaginate
        className="dnk-pagination"
        previousLabel={<IoIosArrowBack className="text-base" />}
        nextLabel={<IoIosArrowForward className="text-base" />}
        breakLabel="…"
        pageCount={pageCount}
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        onPageChange={onPageChange}
        forcePage={forcePage}
        activeClassName="dnk-page-active"
        disabledClassName="disabled"
      />
    </div>
  );
}
