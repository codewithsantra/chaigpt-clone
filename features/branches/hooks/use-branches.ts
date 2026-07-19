"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listBranches,
  createBranch,
  renameBranch,
  deleteBranch,
  getBranchMessages,
} from "../actions/branch-actions";

const branchKeys = {
  byConversation: (id: string) => ["branches", id] as const,
  messages: (branchId: string) => ["branch-messages", branchId] as const,
};

export function useBranches(conversationId: string) {
  return useQuery({
    queryKey: branchKeys.byConversation(conversationId),
    queryFn: () => listBranches(conversationId),
    retry: false,
  });
}

export function useBranchMessages(branchId: string | null) {
  return useQuery({
    queryKey: branchKeys.messages(branchId || ""),
    queryFn: () => (branchId ? getBranchMessages(branchId) : Promise.resolve([])),
    enabled: !!branchId,
  });
}

export function useCreateBranch(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (opts: {
      name?: string;
      parentBranchId?: string;
      branchPointMessageId?: string;
    }) => createBranch(conversationId, opts),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: branchKeys.byConversation(conversationId),
      });
      toast.success("Branch created");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not create branch");
    },
  });
}

export function useRenameBranch(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ branchId, name }: { branchId: string; name: string }) =>
      renameBranch(branchId, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: branchKeys.byConversation(conversationId),
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not rename branch");
    },
  });
}

export function useDeleteBranch(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (branchId: string) => deleteBranch(branchId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: branchKeys.byConversation(conversationId),
      });
      toast.success("Branch deleted");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not delete branch");
    },
  });
}
