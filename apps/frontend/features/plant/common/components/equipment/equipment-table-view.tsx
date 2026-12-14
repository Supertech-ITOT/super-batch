"use client";

import { useState } from "react";
import { Button } from "@/common/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { Separator } from "@/common/components/ui/separator";
import { DataTable } from "@/common/components/data-table/data-table";
import { controlModuleColumns } from "./controlModuleColumn";
import { tagColumns } from "./tagColumn";

export default function EquipmentTableView() {
  const [selectedType, setSelectedType] = useState<string>("controlmodule");

  return (
    <>
      <div className="flex h-full w-full flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-54 shadow-none focus:ring-0">
              <SelectValue placeholder="Select Type" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="controlmodule">Control Module</SelectItem>
              <SelectItem value="tag">Tag</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-2">
            <Button variant="destructive" className="w-24 text-white">
              Delete
            </Button>
            <Button className="w-24 text-white">Save</Button>
          </div>
        </div>
        <Separator />
        {selectedType === "controlmodule" ? <DataTable columns={controlModuleColumns} data={[]} /> : <DataTable columns={tagColumns} data={[]} />}
      </div>
    </>
  );
}
