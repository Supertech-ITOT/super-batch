"use client";

import { OpcUaServerConfigResponse } from "@/features/plant/opcua/types/opcua.types";
import { OpcUaServerConfigDialogState } from "./opcua-view";
import { Server, Clock, CalendarDays, ShieldCheck, User, Globe, MoreVertical, IdCardLanyardIcon, Loader2 } from "lucide-react";
import { Separator } from "@/common/components/ui/separator";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/common/components/ui/dropdown-menu";
import { format } from "date-fns";

interface OpcUaServerConfigCardProps {
  server: OpcUaServerConfigResponse;
  connected?: boolean;
  setDialog: React.Dispatch<React.SetStateAction<OpcUaServerConfigDialogState>>;
}

export default function OpcUaServerConfigCard({ server, connected, setDialog }: OpcUaServerConfigCardProps) {
  const showUsername = server.authenticationType === "USERNAME_PASSWORD";

  const formatDate = (date: string) => {
    if (!date) return "-";
    return format(new Date(date), "dd MMM yyyy, hh:mm a");
  };

  return (
    <div className="w-full max-w-105 rounded-xl border bg-card shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="px-4">
        <Separator className="w-3/4 mx-auto" />
      </div>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center w-full justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Server size={22} className="text-primary" />
            <h2 className="font-semibold text-xl truncate uppercase tracking-wider">{server.name}</h2>
          </div>
          <div className="flex items-center gap-1">
            {connected === true ? (
              <Badge className="bg-primary text-white ">Connected</Badge>
            ) : connected === false ? (
              <Badge variant="destructive">Disconnected</Badge>
            ) : (
              <Badge variant="secondary" className="px-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialog({
                      open: true,
                      action: "edit",
                      serverConfigId: server.id,
                    });
                  }}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialog({
                      open: true,
                      action: "delete",
                      serverConfigId: server.id,
                    });
                  }}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* dialog */}
          </div>
        </div>
      </div>
      <div className="px-4">
        <Separator className="w-3/4 mx-auto" />
      </div>
      {/* Server Details */}
      <div className="p-4 space-y-4">
        {/* Endpoint */}
        <div className="flex items-start justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2 shrink-0">
            <Globe size={15} />
            Endpoint URL:
          </span>

          <code className="text-sm font-mono font-semi-bold bg-muted-foreground/10 px-2 py-1 rounded-md break-all text-right whitespace-nowrap overflow-x-auto scrollbar-none">
            {server.endpointUrl}
          </code>
        </div>
        {/* Authentication */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2 shrink-0">
            <User size={15} />
            Authentication:
          </span>
          <span className="text-xs font-mono font-semi-bold bg-muted-foreground/10 px-2 py-1 rounded-md whitespace-nowrap overflow-x-auto scrollbar-none">
            {server.authenticationType.replace("_", " ")}
          </span>
        </div>
        {/* Usernam */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2">
            <IdCardLanyardIcon size={15} />
            Username:
          </span>

          <span className="text-sm font-mono font-semi-bold bg-muted-foreground/10 break-all whitespace-nowrap overflow-x-auto scrollbar-none">
            {server.username || "-"}
          </span>
        </div>
        {/* Security Policy */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck size={15} />
            Security Policy:
          </span>

          <span className="text-xs font-mono font-semi-bold bg-muted-foreground/10 px-2 py-1 rounded-md break-all text-right whitespace-nowrap overflow-x-auto scrollbar-none">
            {server.securityPolicy.replace("_", " ")}
          </span>
        </div>
        {/* Scan Rate */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2">
            <Clock size={15} />
            Scan Rate:
          </span>

          <span className="text-xs font-mono font-semi-bold bg-muted-foreground/10 px-2 py-1 rounded-md whitespace-nowrap">
            {server.scanRate ?? 1000} ms
          </span>
        </div>
      </div>
      <div className="px-4">
        <Separator className="w-3/4 mx-auto" />
      </div>

      {/* Footer */}

      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        <div className="space-y-2 min-w-0">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <CalendarDays size={14} />
            Created At
          </p>

          <p className="text-xs font-medium flex items-center gap-1">
            <span className="truncate">{formatDate(server.createdAt)}</span>
          </p>
        </div>

        <div className="space-y-2 min-w-0 pl-3">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock size={14} />
            Updated At
          </p>

          <p className="text-xs font-medium flex items-center gap-1">
            <span className="truncate">{formatDate(server.updatedAt)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
