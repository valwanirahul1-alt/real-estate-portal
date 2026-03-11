import Array "mo:core/Array";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";

actor {
  type InquiryId = Nat;
  type InquirySection = { #buySell; #rental; #other };

  type Inquiry = {
    id : InquiryId;
    customerName : Text;
    contactInfo : Text;
    message : Text;
    isPublic : Bool;
    section : InquirySection;
    timestamp : Time.Time;
    adminReply : ?Text;
  };

  module Inquiry {
    public func compare(a : Inquiry, b : Inquiry) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type Booking = {
    id : Nat;
    customerName : Text;
    contactInfo : Text;
    date : Text;
    timeSlot : Text;
    notes : ?Text;
    timestamp : Time.Time;
  };

  module Booking {
    public func compare(a : Booking, b : Booking) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type SearchInterest = {
    id : Nat;
    section : InquirySection;
    city : Text;
    area : Text;
    budgetLabel : Text;
    timestamp : Time.Time;
  };

  module SearchInterest {
    public func compare(a : SearchInterest, b : SearchInterest) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type OwnerProfile = {
    ownerName : Text;
    businessName : Text;
    phone : Text;
    email : Text;
    address : Text;
    description : Text;
    profileImageUrl : ?Text;
  };

  type SiteSettings = {
    heroTitle : Text;
    heroSubtitle : Text;
    announcementText : ?Text;
  };

  // Persistent storage
  var nextInquiryId = 1;
  var nextBookingId = 1;
  var nextSearchInterestId = 1;

  let inquiries = Map.empty<InquiryId, Inquiry>();
  let bookings = Map.empty<Nat, Booking>();
  let searchInterests = Map.empty<Nat, SearchInterest>();

  var ownerProfile : ?OwnerProfile = null;
  var siteSettings : ?SiteSettings = null;

  // Inquiry Management

  public shared ({ caller }) func submitInquiry(customerName : Text, contactInfo : Text, message : Text, isPublic : Bool, section : InquirySection) : async Inquiry {
    let inquiry : Inquiry = {
      id = nextInquiryId;
      customerName;
      contactInfo;
      message;
      isPublic;
      section;
      timestamp = Time.now();
      adminReply = null;
    };
    inquiries.add(nextInquiryId, inquiry);
    nextInquiryId += 1;
    inquiry;
  };

  public query ({ caller }) func listPublicInquiries(section : InquirySection) : async [Inquiry] {
    inquiries.values().filter(
      func(i) {
        i.isPublic and i.section == section
      }
    ).toArray().sort();
  };

  public query ({ caller }) func listAllInquiries() : async [Inquiry] {
    inquiries.values().toArray().sort();
  };

  public shared ({ caller }) func addAdminReply(inquiryId : InquiryId, reply : Text) : async () {
    switch (inquiries.get(inquiryId)) {
      case (null) { Runtime.trap("Inquiry not found") };
      case (?inquiry) {
        let updatedInquiry = {
          id = inquiryId;
          customerName = inquiry.customerName;
          contactInfo = inquiry.contactInfo;
          message = inquiry.message;
          isPublic = inquiry.isPublic;
          section = inquiry.section;
          timestamp = inquiry.timestamp;
          adminReply = ?reply;
        };
        inquiries.add(inquiryId, updatedInquiry);
      };
    };
  };

  // Meeting/Visit Booking

  public shared ({ caller }) func submitBooking(customerName : Text, contactInfo : Text, date : Text, timeSlot : Text, notes : ?Text) : async Booking {
    let booking : Booking = {
      id = nextBookingId;
      customerName;
      contactInfo;
      date;
      timeSlot;
      notes;
      timestamp = Time.now();
    };
    bookings.add(nextBookingId, booking);
    nextBookingId += 1;
    booking;
  };

  public query ({ caller }) func listAllBookings() : async [Booking] {
    bookings.values().toArray().sort();
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not bookings.containsKey(bookingId)) {
      Runtime.trap("Booking not found");
    };
    bookings.remove(bookingId);
  };

  // Property Search Interest

  public shared ({ caller }) func submitSearchInterest(section : InquirySection, city : Text, area : Text, budgetLabel : Text) : async SearchInterest {
    let interest : SearchInterest = {
      id = nextSearchInterestId;
      section;
      city;
      area;
      budgetLabel;
      timestamp = Time.now();
    };
    searchInterests.add(nextSearchInterestId, interest);
    nextSearchInterestId += 1;
    interest;
  };

  public query ({ caller }) func listAllSearchInterests() : async [SearchInterest] {
    searchInterests.values().toArray().sort();
  };

  // Owner/Business Profile

  public shared ({ caller }) func saveOwnerProfile(profile : OwnerProfile) : async () {
    ownerProfile := ?profile;
  };

  public query ({ caller }) func getOwnerProfile() : async ?OwnerProfile {
    ownerProfile;
  };

  // Site Content

  public shared ({ caller }) func saveSiteSettings(settings : SiteSettings) : async () {
    siteSettings := ?settings;
  };

  public query ({ caller }) func getSiteSettings() : async ?SiteSettings {
    siteSettings;
  };
};
