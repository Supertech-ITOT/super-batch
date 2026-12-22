"use client";

import { KeyRound, ShieldCheck, Users } from "lucide-react";

import CommonTabs, {
    TabItem,
} from "@/common/components/common-tabs";

const tabs: TabItem[] = [
    {
        label: "Roles",
        path: "/Manager/roles/",
        icon: ShieldCheck,
    },
    {
        label: "Users",
        path: "/Manager/users/",
        icon: Users,
    },
    {
        label: "License",
        path: "/Manager/license/",
        icon: KeyRound,
    },
];

export default function ManagerTab() {
    return <CommonTabs tabs={tabs} />;
}