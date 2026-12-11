"use client";

import { LayoutGrid, LucideClipboardCheck, MessageSquareQuoteIcon, Network, Package, SlidersHorizontal, Workflow } from "lucide-react";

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
    label: "Process Configuration",
    path: "/PlantModel/process/",
    icon: Workflow,
  },
  {
    label: "Predefined Message",
    path: "/PlantModel/message/",
    icon: MessageSquareQuoteIcon,
  },
  {
    label: "Check Parameter",
    path: "/PlantModel/check-parameter/",
    icon: LucideClipboardCheck,
  },
  {
    label: "Opc UA",
    path: "/PlantModel/opc-ua/",
    icon: Network,
  },
  {
    label: "Control Module",
    path: "/PlantModel/control-module/",
    icon: SlidersHorizontal,
  },
];

export default function PlantTab() {
  return <CommonTabs tabs={tabs} />;
}
