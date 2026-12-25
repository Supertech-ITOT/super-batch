"use client";
import { Button } from "@/common/components/ui/button";
import { Separator } from "@/common/components/ui/separator";
import { MessageSquareQuote, PencilLine, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import CreateMessageDialog from "./create-message-dialog";
import { useGetMessages } from "@/features/plant/message/hooks/use-messages";
import { columns } from "./columns";
import UpdateMessageDialog from "./update-message-dialog";
import DeleteMessageDialog from "./delete-message-dialog";
import FeedbackState from "@/common/components/feedback-state";
import MessageSkeleton from "./message-skeleton";
import DataTableSearch from "@/common/components/data-table/data-table-search";
import { DataTable } from "@/common/components/data-table/data-table";

type MessageAction = "create" | "edit" | "delete";
export type MessageDialogState = {
  open: boolean;
  action: MessageAction | null;
  id: number | null;
};
export default function MessageView() {
  const [dialog, setDialog] = useState<MessageDialogState>({ open: false, action: null, id: null });
  const { data: messages, isLoading: messagesLoading, isError: messagesIsError } = useGetMessages();
  const loading = messagesLoading;
  const error = messagesIsError;
  const closeDialog = () => setDialog({ open: false, action: null, id: null });
  if (loading) {
    return <MessageSkeleton />;
  }
  if (error) {
    return <FeedbackState variant="error" />;
  }
  if (!messages) {
    return <FeedbackState variant="empty" />;
  }

  return (
    <div className="flex flex-1 min-w-0 flex-col rounded-2xl border bg-card p-2 shadow sm:p-4 lg:min-h-0 lg:overflow-hidden">
      <div className="flex shrink-0 justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border shadow sm:size-28">
            <MessageSquareQuote className="size-8 text-primary sm:size-16" />
          </div>
          <div className="flex min-w-0 flex-col">
            <h1 className="font-bold text-lg uppercase tracking-wider text-primary sm:text-xl">Messages</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Create and manage predefined messages for batch recipes, improving consistency and reducing manual entry.
            </p>
          </div>
        </div>
      </div>
      <Separator className="my-2 shrink-0" />
      <div className="min-w-0 flex-1 lg:min-h-0">
        <DataTable
          columns={columns}
          data={messages ?? []}
          pageSize={10}
          rowClassName="h-14.5"
          tableClassName="min-h-[500px] lg:min-h-0"
          toolbar={(table) => (
            <div className="flex items-center gap-2">
              <DataTableSearch table={table} column="name" placeholder="Search messages..." />
              <Button className="ml-auto text-white h-8 sm:h-10" onClick={() => setDialog({ open: true, action: "create", id: null })}>
                <Plus className="mr-2 h-4 w-4" />
                Add Messages
              </Button>
            </div>
          )}
          contextMenu={{
            label: "Actions",
            items: [
              {
                label: "Edit",
                icon: PencilLine,
                onClick: (row) => setDialog({ action: "edit", id: row.id, open: true }),
              },
              {
                label: "Delete",
                icon: Trash2,
                onClick: (row) => setDialog({ action: "delete", id: row.id, open: true }),
                variant: "destructive",
              },
            ],
          }}
        />
      </div>
      {
        <>
          {dialog.action === "create" && <CreateMessageDialog open onClose={closeDialog} />}
          {dialog.action === "edit" && dialog.id !== null && <UpdateMessageDialog open={dialog.open} messageId={dialog.id} onClose={closeDialog} />}
          {dialog.action === "delete" && dialog.id !== null && <DeleteMessageDialog open={dialog.open} messageId={dialog.id} onClose={closeDialog} />}
        </>
      }
    </div>
  );
}
