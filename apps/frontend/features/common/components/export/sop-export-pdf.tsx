import { Text, View } from "@react-pdf/renderer";
import { PDFDocument, PDFFooter, PDFPage, PDFTheme } from "@/common/components/pdf";
import { PDFHeader } from "@/common/components/pdf/core/PDFHeader";
import { styles } from "@/common/components/pdf/core/PDFStyles";
import { PDFBadge } from "@/common/components/pdf/elements/PDFBadge";
import { PDFGrid } from "@/common/components/pdf/elements/PDFGrid";
import PDFStatsCard from "@/common/components/pdf/elements/PDFStatsCard";
import { PDFColumnDef, PDFTable } from "@/common/components/pdf/elements/PDFTable";
import { ReportMetadataResponse } from "@/features/report/types/report.types";
import { getPDFColorByText } from "@/common/utils/color.util";
import { minutesToADuration } from "@/common/utils/duration.util";

export interface SopExportStep {
  stepNo: number;
  message: string;
  stdTime: number;
  transitionName: string;
  actionName: string;
  parametersText: string;
  materialsText: string;
  sourceCode: string;
  destCode: string;
}

export interface SopExportMaterialSummary {
  name: string;
  stdQty: number;
}

export interface SopExportData {
  fileBaseName: string;
  title: string;
  subtitle: string;
  quantityUnit: string;
  details: { label: string; value: string }[];
  stats: {
    batchSize: number;
    totalSteps: number;
    totalMaterials: number;
    totalDuration: number;
  };
  materialSummary: SopExportMaterialSummary[];
  steps: SopExportStep[];
}

const cellStyle = { fontSize: 6 };

const getStepColumns = (): PDFColumnDef<SopExportStep>[] => [
  {
    accessorKey: "stepNo",
    header: "Step",
    width: "5%",
    meta: { align: "center" },
    cell: ({ row }) => <Text style={{ ...cellStyle, fontWeight: "bold" }}>{row.original.stepNo}</Text>,
  },
  {
    accessorKey: "message",
    header: "Message",
    width: "19%",
    meta: { align: "left" },
    cell: ({ row }) => <Text style={cellStyle}>{row.original.message || "-"}</Text>,
  },
  {
    accessorKey: "stdTime",
    header: "Std Time",
    width: "8%",
    meta: { align: "center" },
    cell: ({ row }) => <Text style={cellStyle}>{minutesToADuration(row.original.stdTime)}</Text>,
  },
  {
    header: "Process",
    width: "20%",
    meta: { align: "left" },
    cell: ({ row }) => {
      const transitionColors = getPDFColorByText(row.original.transitionName);
      const actionColors = getPDFColorByText(row.original.actionName);
      return (
        <View style={{ width: "100%", alignSelf: "stretch", gap: 2 }}>
          <View style={{ width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 3 }}>
            <Text style={{ fontSize: 5, color: PDFTheme.muted }}>Transition</Text>
            <PDFBadge compact backgroundColor={transitionColors.backgroundColor} color={transitionColors.color}>
              {row.original.transitionName || "-"}
            </PDFBadge>
          </View>
          <View style={{ width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 3 }}>
            <Text style={{ fontSize: 5, color: PDFTheme.muted }}>Action</Text>
            <PDFBadge compact backgroundColor={actionColors.backgroundColor} color={actionColors.color}>
              {row.original.actionName || "-"}
            </PDFBadge>
          </View>
        </View>
      );
    },
  },
  {
    accessorKey: "parametersText",
    header: "Parameters",
    width: "18%",
    meta: { align: "left" },
    cell: ({ row }) => <Text style={cellStyle}>{row.original.parametersText || "-"}</Text>,
  },
  {
    accessorKey: "materialsText",
    header: "Materials",
    width: "18%",
    meta: { align: "left" },
    cell: ({ row }) => <Text style={cellStyle}>{row.original.materialsText || "-"}</Text>,
  },
  {
    header: "Source -> Dest",
    width: "12%",
    meta: { align: "center" },
    cell: ({ row }) => (
      <Text style={cellStyle}>
        {row.original.sourceCode ? `${row.original.sourceCode} -> ${row.original.destCode}` : row.original.destCode || "-"}
      </Text>
    ),
  },
];

const getMaterialColumns = (unit: string): PDFColumnDef<SopExportMaterialSummary>[] => [
  {
    accessorKey: "name",
    header: "Material",
    meta: { align: "left" },
    cell: ({ row }) => <Text style={cellStyle}>{row.original.name}</Text>,
  },
  {
    accessorKey: "stdQty",
    header: `Standard Quantity (${unit})`,
    width: "30%",
    meta: { align: "right" },
    cell: ({ row }) => (
      <Text style={{ ...cellStyle, fontWeight: "bold" }}>
        {row.original.stdQty.toFixed(2)} {unit}
      </Text>
    ),
  },
];

interface SopExportPDFProps {
  data: SopExportData;
  metadata: ReportMetadataResponse;
}

export function SopExportPDF({ data, metadata }: SopExportPDFProps) {
  return (
    <PDFDocument title={data.title}>
      <PDFPage wrap>
        <View fixed>
          <PDFHeader
            title={data.title}
            subtitle={data.subtitle}
            companyName={metadata.companyName}
            generatedBy={metadata.generatedBy}
            generatedByEmail={metadata.generatedByEmail}
            generatedAt={metadata.generatedAt}
            companyLogo={metadata.companyLogo}
          />
        </View>

        <Text style={styles.sectionTitle}>Details</Text>
        <PDFGrid columns={4} gap={3}>
          {data.details.map((item) => (
            <View key={item.label}>
              <Text style={{ color: PDFTheme.muted, fontSize: 6 }}>{item.label}</Text>
              <Text style={{ fontWeight: "bold", fontSize: 6 }}>{item.value || "-"}</Text>
            </View>
          ))}
        </PDFGrid>

        <Text style={styles.sectionTitle}>Summary</Text>
        <PDFStatsCard
          columns={4}
          data={[
            { label: "Batch Size", value: Number(data.stats.batchSize.toFixed(2)), unit: "KG" },
            { label: "Total Steps", value: data.stats.totalSteps },
            { label: "Total Materials", value: data.stats.totalMaterials },
            { label: "Total Duration", value: data.stats.totalDuration, unit: "min" },
          ]}
        />

        {data.materialSummary.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Material Summary</Text>
            <PDFTable columns={getMaterialColumns(data.quantityUnit)} data={data.materialSummary} />
            <View
              style={{
                flexDirection: "row",
                padding: 4,
                backgroundColor: PDFTheme.card,
                borderTopWidth: 0.75,
                borderTopColor: PDFTheme.primary,
              }}
            >
              <Text style={{ flex: 1, fontSize: 6.5, fontWeight: "bold", color: PDFTheme.foreground, paddingHorizontal: 3 }}>
                Total
              </Text>
              <Text
                style={{
                  width: "30%",
                  fontSize: 6.5,
                  fontWeight: "bold",
                  textAlign: "right",
                  color: PDFTheme.primary,
                  paddingHorizontal: 3,
                }}
              >
                {data.materialSummary.reduce((sum, m) => sum + m.stdQty, 0).toFixed(2)} {data.quantityUnit}
              </Text>
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>SOP Steps</Text>
        <PDFTable columns={getStepColumns()} data={data.steps} />

        <PDFFooter />
      </PDFPage>
    </PDFDocument>
  );
}
