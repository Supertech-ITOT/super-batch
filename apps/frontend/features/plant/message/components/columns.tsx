"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MessageResponse } from "@/features/plant/message/types/messages.types";

export const columns: ColumnDef<MessageResponse>[] = [
  {
    accessorKey: "name",
    header: "Message",
    meta: {
      align: "left",
    },
    cell: ({ row }) => (
      <div className="wrap-break-word whitespace-normal line-clamp-2 leading-5" title={row.original.name}>
        {row.original.name}
      </div>
    ),
  },
];
