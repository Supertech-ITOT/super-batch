"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { Badge } from "@/common/components/ui/badge";
import { CheckParameterResponse, CheckParameterType, CheckParameterTypeBadgeStyles } from "../types/checkParameter.types";

export const columns: ColumnDef<CheckParameterResponse>[] = [
  {
    accessorKey: "name",
    header: "Check Name",
    meta: {
      align: "left",
    },
  },
  {
    accessorKey: "type",
    header: "Check Type",
    cell: ({ row }) => {
      const type = row.original.type;

      return (
        <Badge variant="outline" className={CheckParameterTypeBadgeStyles[type as keyof typeof CheckParameterTypeBadgeStyles]}>
          {toDisplayText(type)}
        </Badge>
      );
    },
    meta: {
      align: "center",
    },
  },
  {
    id: "rangeOptions",
    header: "Range / Options",
    cell: ({ row }) => {
      const checkParameter = row.original;

      if (checkParameter.type === CheckParameterType.QUANTITATIVE) {
        return checkParameter.isMinMax ? (
          <span>
            {checkParameter.min} - {checkParameter.max}
          </span>
        ) : (
          <span>N/A</span>
        );
      }

      const allowedOptions = checkParameter.options
        ?.filter((option) => option.isAllowed)
        .map((option) => option.value)
        .join(", ");

      const notAllowedOptions = checkParameter.options
        ?.filter((option) => !option.isAllowed)
        .map((option) => option.value)
        .join(", ");

      return (
        <div className="text-sm">
          <div className="flex flex-row ">
            <span className="font-medium">Allowed:</span>
            <p className="wrap-break-word whitespace-normal line-clamp-1 leading-5" title={allowedOptions}>
              {allowedOptions || "-"}
            </p>
          </div>
          <div className="flex flex-row ">
            <span className="font-medium">Not Allowed:</span>
            <p className="wrap-break-word whitespace-normal line-clamp-1 leading-5" title={allowedOptions}>
              {notAllowedOptions || "-"}
            </p>
          </div>
        </div>
      );
    },
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "product",
    header: "Product",
    cell: ({ row }) => {
      const products = row.original.product;
      const productsName = products?.length ? products.map((product) => product.name).join(", ") : "-";
      return (
        <span className="wrap-break-word whitespace-normal line-clamp-2 leading-5" title={productsName}>
          {productsName}
        </span>
      );
    },
    meta: {
      align: "left",
    },
  },
];
