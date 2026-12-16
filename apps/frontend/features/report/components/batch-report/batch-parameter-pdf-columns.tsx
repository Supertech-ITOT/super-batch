import { Text } from "@react-pdf/renderer";
import { format } from "date-fns";
import { PDFColumnDef } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme } from "@/common/components/pdf";
import { ParameterValueData } from "../../types/report.types";

const cellStyle = { fontSize: 6 };

const varianceStyle = (value: number) => ({
  ...cellStyle,
  fontWeight: "bold" as const,
  color: value < 0 ? PDFTheme.primary : value > 0 ? PDFTheme.destructive : PDFTheme.muted,
});

const formatValue = (value: number | null) => (value == null ? "-" : value.toFixed(2));

const formatDateTime = (value: string) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "-";

  return format(new Date(value), "dd MMM yy hh:mm a");
};

export const batchParameterPdfColumns: PDFColumnDef<ParameterValueData>[] = [
  {
    accessorKey: "stepNo",
    header: "Step",
    width: "10%",
    cell: ({ row }) => <Text style={cellStyle}>{row.original.stepNo}</Text>,
    meta: { align: "center" },
  },
  {
    accessorKey: "dateTime",
    header: "Date & Time",
    width: "20%",
    cell: ({ row }) => <Text style={cellStyle}>{formatDateTime(row.original.dateTime)}</Text>,
    meta: { align: "center" },
  },
  {
    accessorKey: "stdVal",
    header: "Standard",
    width: "17%",
    cell: ({ row }) => <Text style={cellStyle}>{formatValue(row.original.stdVal)}</Text>,
    meta: { align: "center" },
  },
  {
    accessorKey: "actVal",
    header: "Actual",
    width: "17%",
    cell: ({ row }) => <Text style={cellStyle}>{formatValue(row.original.actVal)}</Text>,
    meta: { align: "center" },
  },
  {
    accessorKey: "deviation",
    header: "Deviation",
    width: "18%",
    cell: ({ row }) => {
      const value = row.original.deviation;

      return (
        <Text style={value == null ? cellStyle : varianceStyle(value)}>{value == null ? "-" : `${value > 0 ? "+" : ""}${value.toFixed(2)}`}</Text>
      );
    },
    meta: { align: "center" },
  },
  {
    accessorKey: "deviationPercent",
    header: "Deviation %",
    width: "18%",
    cell: ({ row }) => {
      const value = row.original.deviationPercent;

      return (
        <Text style={value == null ? cellStyle : varianceStyle(value)}>{value == null ? "-" : `${value > 0 ? "+" : ""}${value.toFixed(2)} %`}</Text>
      );
    },
    meta: { align: "center" },
  },
];

export default batchParameterPdfColumns;
