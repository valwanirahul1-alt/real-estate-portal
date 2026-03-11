import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SiteSettings {
    announcementText?: string;
    heroSubtitle: string;
    heroTitle: string;
}
export type Time = bigint;
export type InquiryId = bigint;
export interface SearchInterest {
    id: bigint;
    area: string;
    city: string;
    section: InquirySection;
    budgetLabel: string;
    timestamp: Time;
}
export interface Booking {
    id: bigint;
    customerName: string;
    contactInfo: string;
    date: string;
    notes?: string;
    timestamp: Time;
    timeSlot: string;
}
export interface Inquiry {
    id: InquiryId;
    customerName: string;
    contactInfo: string;
    adminReply?: string;
    section: InquirySection;
    message: string;
    timestamp: Time;
    isPublic: boolean;
}
export interface OwnerProfile {
    ownerName: string;
    businessName: string;
    description: string;
    email: string;
    address: string;
    phone: string;
    profileImageUrl?: string;
}
export enum InquirySection {
    rental = "rental",
    other = "other",
    buySell = "buySell"
}
export interface backendInterface {
    addAdminReply(inquiryId: InquiryId, reply: string): Promise<void>;
    cancelBooking(bookingId: bigint): Promise<void>;
    getOwnerProfile(): Promise<OwnerProfile | null>;
    getSiteSettings(): Promise<SiteSettings | null>;
    listAllBookings(): Promise<Array<Booking>>;
    listAllInquiries(): Promise<Array<Inquiry>>;
    listAllSearchInterests(): Promise<Array<SearchInterest>>;
    listPublicInquiries(section: InquirySection): Promise<Array<Inquiry>>;
    saveOwnerProfile(profile: OwnerProfile): Promise<void>;
    saveSiteSettings(settings: SiteSettings): Promise<void>;
    submitBooking(customerName: string, contactInfo: string, date: string, timeSlot: string, notes: string | null): Promise<Booking>;
    submitInquiry(customerName: string, contactInfo: string, message: string, isPublic: boolean, section: InquirySection): Promise<Inquiry>;
    submitSearchInterest(section: InquirySection, city: string, area: string, budgetLabel: string): Promise<SearchInterest>;
}
