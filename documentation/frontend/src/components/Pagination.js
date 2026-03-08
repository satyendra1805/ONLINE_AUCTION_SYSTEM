import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Pagination() {
  const nav = useNavigate();
  const { pathname } = useLocation();

  const pages = ["/", "/architecture"];
  const index = pages.indexOf(pathname);

  return (
    <div className="pagination-row">
      <button
        className="pagination-btn prev-btn"
        disabled={index === 0}
        onClick={() => nav(pages[Math.max(0, index - 1)])}
      >
        Previous
      </button>

      <button
        className="pagination-btn next-btn"
        disabled={index === pages.length - 1}
        onClick={() => nav(pages[Math.min(pages.length - 1, index + 1)])}
      >
        Next
      </button>
    </div>
  );
}
