"use client";

import { Database, LayoutGrid, LucideClipboardCheck, MessageSquareQuoteIcon, Network, Package, Server, SlidersHorizontal, Workflow } from "lucide-react";

import CommonTabs, { TabItem } from "@/common/components/common-tabs";

const tabs: TabItem[] = [
  {
    label: "Overview",
    path: "/PlantModel/",
    icon: LayoutGrid,
  },
  {
    label: "Materials",
    path: "/PlantModel/materials/",
    icon: Package,
  },
  {
    label: "Process",
    path: "/PlantModel/process/",
    icon: Workflow,
  },
  {
    label: "Messages",
    path: "/PlantModel/message/",
    icon: MessageSquareQuoteIcon,
  },
  {
    label: "Checks",
    path: "/PlantModel/check-parameter/",
    icon: LucideClipboardCheck,
  },
  {
    label: "OPC UA",
    path: "/PlantModel/opc-ua/",
    icon: Server,
  },
  {
    label: "Control Module",
    path: "/PlantModel/control-module/",
    icon: SlidersHorizontal,
  },
  {
    label: "Storage",
    path: "/PlantModel/storage/",
    icon: Database,
  },
];

export default function PlantTab() {
  return <CommonTabs tabs={tabs} />;
}
