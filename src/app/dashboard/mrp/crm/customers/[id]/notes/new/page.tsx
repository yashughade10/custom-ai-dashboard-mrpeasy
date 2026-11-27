"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mrpApi } from "@/services/mrpApi";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link, Cloud, HardDrive, Share2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AddNewCustomerNotePage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id as string;
  const queryClient = useQueryClient();

  const [note, setNote] = useState("");

  const { data: customerResponse } = useQuery({
    queryKey: ["mrpCustomer", customerId],
    queryFn: () => mrpApi.getCustomerById(customerId),
    enabled: !!customerId,
  });

  const customer = customerResponse?.data;
  const companyLabel = customer
    ? `${customer.customer_number || ""} ${customer.name || ""}`.trim()
    : customerId;

  const addNoteMutation = useMutation({
    mutationFn: (noteText: string) =>
      mrpApi.createCustomerNote(customerId, { note: noteText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mrpCustomerNotes", customerId] });
      toast.success("Note added successfully");
      router.back();
    },
    onError: (error: any) => {
      console.error("Error adding note:", error);
      toast.error(error?.message || "Failed to add note");
    },
  });

  const handleSave = () => {
    if (!note.trim()) {
      toast.error("Note is required");
      return;
    }
    addNoteMutation.mutate(note.trim());
  };

  return (
    <div className="flex flex-col h-full bg-[#f4f7fb] min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Add a new note</h1>

        {/* Top Toolbar */}
        <div className="flex gap-2 mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="h-8 px-6 text-sm font-medium text-blue-600 border-blue-100 bg-blue-50/50 hover:bg-blue-100 cursor-pointer"
          >
            Back
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={addNoteMutation.isPending || !note.trim()}
            className="h-8 px-6 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          >
            {addNoteMutation.isPending ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </div>

        {/* Form Fields */}
        <div className="bg-white p-6 rounded shadow-sm border border-gray-200">
          <div className="space-y-6">
            <div className="grid grid-cols-[100px_1fr] items-baseline gap-4">
              <label className="text-sm text-right text-gray-700">Company</label>
              <div className="text-sm text-gray-900 font-medium uppercase">
                {companyLabel}
              </div>
            </div>

            <div className="grid grid-cols-[100px_1fr] items-start gap-4">
              <label className="text-sm text-right text-gray-700 pt-2">Note *</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Enter note..."
                className="min-h-[120px] bg-blue-50/30 border-blue-200 focus-visible:ring-blue-500 rounded-sm text-xs"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-[100px_1fr] items-center gap-4">
              <label className="text-sm text-right text-gray-700">Files</label>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                  <Cloud className="w-4 h-4" />
                </div>
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                  <Link className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Toolbar */}
        <div className="flex gap-2 mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="h-8 px-6 text-sm font-medium text-blue-600 border-blue-100 bg-blue-50/50 hover:bg-blue-100 cursor-pointer"
          >
            Back
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={addNoteMutation.isPending || !note.trim()}
            className="h-8 px-6 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          >
            {addNoteMutation.isPending ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
