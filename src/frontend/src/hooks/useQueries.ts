import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { InquirySection } from "../backend.d";
import type { OwnerProfile, SiteSettings } from "../backend.d";
import { useActor } from "./useActor";

export function useSiteSettings() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["siteSettings"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getSiteSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOwnerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ownerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOwnerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      try {
        await actor.listAllInquiries();
        return true;
      } catch {
        return false;
      }
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function usePublicInquiries(section: InquirySection) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["publicInquiries", section],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPublicInquiries(section);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllInquiries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allInquiries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllInquiries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllSearchInterests() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allSearchInterests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllSearchInterests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitSearchInterest() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      section,
      city,
      area,
      budgetLabel,
    }: {
      section: InquirySection;
      city: string;
      area: string;
      budgetLabel: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitSearchInterest(section, city, area, budgetLabel);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allSearchInterests"] });
    },
  });
}

export function useSubmitInquiry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      customerName,
      contactInfo,
      message,
      isPublic,
      section,
    }: {
      customerName: string;
      contactInfo: string;
      message: string;
      isPublic: boolean;
      section: InquirySection;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitInquiry(
        customerName,
        contactInfo,
        message,
        isPublic,
        section,
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["publicInquiries", vars.section] });
      qc.invalidateQueries({ queryKey: ["allInquiries"] });
    },
  });
}

export function useSubmitBooking() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      customerName,
      contactInfo,
      date,
      timeSlot,
      notes,
    }: {
      customerName: string;
      contactInfo: string;
      date: string;
      timeSlot: string;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitBooking(
        customerName,
        contactInfo,
        date,
        timeSlot,
        notes,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}

export function useAddAdminReply() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      inquiryId,
      reply,
    }: { inquiryId: bigint; reply: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addAdminReply(inquiryId, reply);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allInquiries"] });
      qc.invalidateQueries({ queryKey: ["publicInquiries"] });
    },
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.cancelBooking(bookingId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}

export function useSaveSiteSettings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: SiteSettings) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveSiteSettings(settings);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["siteSettings"] });
    },
  });
}

export function useSaveOwnerProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: OwnerProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveOwnerProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownerProfile"] });
    },
  });
}
