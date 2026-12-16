"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/common/components/ui/dialog";

type Prop = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function ImportDialog({ open, onOpenChange }: Prop) {
  const [activeSection, setActiveSection] = useState("branding");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[85vh]! max-h-225! w-[95vw]! max-w-5xl! overflow-hidden  sm:w-full">
        <DialogHeader>
          <DialogTitle>Import Recipe</DialogTitle>
          <DialogDescription>Import Recipe from Excel,csv,dbf and more</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
