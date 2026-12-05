import React from "react";
import { getBreadCrumbByMenu } from "@utils/common";
import { ChevronRight } from "lucide-react";

function BreadCrumb({ menuName }) {
  const breadCrumb = getBreadCrumbByMenu(menuName) || [];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {breadCrumb.map((text, index) => (
          <React.Fragment key={index}>
            {index > 0 && <ChevronRight size={14} className="text-gray-400" />}
            <li
              className={`text-[9px]
                ${
                  index === breadCrumb.length - 1
                    ? "font-semibold text-gray-700"
                    : "text-gray-500"
                }
                `}
            >
              {text}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}

export default BreadCrumb;
