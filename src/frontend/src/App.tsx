import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Settings,
  Shield,
  Star,
  User,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { InquirySection } from "./backend.d";
import type { Booking, Inquiry, OwnerProfile, SiteSettings } from "./backend.d";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useAddAdminReply,
  useAllBookings,
  useAllInquiries,
  useAllSearchInterests,
  useCancelBooking,
  useIsAdmin,
  useOwnerProfile,
  usePublicInquiries,
  useSaveOwnerProfile,
  useSaveSiteSettings,
  useSiteSettings,
  useSubmitBooking,
  useSubmitInquiry,
  useSubmitSearchInterest,
} from "./hooks/useQueries";

// ── City / Area Data ───────────────────────────────────────────────────────────
const CITIES = [
  "Gandhidham",
  "Adipur",
  "Bhuj",
  "Mandvi",
  "Mundra",
  "Anjar",
  "Rapar",
  "Nakhatrana",
  "Bachau",
  "Bhachau",
  "Abdasa",
  "Lakhpat",
  "Dayapar",
  "Khavda",
];

const AREA_MAP: Record<string, string[]> = {
  Gandhidham: [
    "Sector 1",
    "Sector 2",
    "Sector 3",
    "Sector 4",
    "Sector 5",
    "Sector 6",
    "Sector 7",
    "Sector 8",
    "Sector 9",
    "Sector 10",
    "Sector 11",
    "Sector 12",
    "Ward 1",
    "Ward 2",
    "Ward 3",
    "Ward 4",
    "Ward 5",
    "Ward 6",
    "Ward 7",
    "Ward 8",
    "Ward 9",
    "Ward 10",
    "Ward 11",
    "Ward 12",
    "Shanti Nagar",
    "Krishna Nagar",
    "Tagore Nagar",
    "Nehru Nagar",
    "Gandhi Nagar",
    "Subhash Nagar",
    "Patel Colony",
  ],
  Adipur: [
    "Sector 1A",
    "Sector 1B",
    "Sector 2",
    "Sector 3",
    "Sector 4",
    "Sector 5",
    "Sector 6",
    "Sector 7",
    "Sector 8",
    "Sector 9",
    "New Adipur",
    "Old Adipur",
    "Madhapar Road",
    "Vikram Nagar",
    "Shivaji Nagar",
  ],
  Bhuj: [
    "Station Road",
    "Bhujpur",
    "Mirzapar Road",
    "Hamirsar",
    "Jubilee Colony",
    "Mahavir Nagar",
    "Shraddhanand Colony",
    "Shyam Nagar",
    "Ramkund",
    "New Bhuj",
    "Old City",
  ],
};

const BUY_BUDGETS = [
  "10 Lakhs – 20 Lakhs",
  "20 Lakhs – 30 Lakhs",
  "30 Lakhs – 40 Lakhs",
  "40 Lakhs – 50 Lakhs",
  "50 Lakhs – 75 Lakhs",
  "75 Lakhs – 1 Crore",
  "1 Crore – 2 Crore",
  "2 Crore – 5 Crore",
  "5 Crore – 10 Crore",
  "10 Crore – 25 Crore",
  "25 Crore – 50 Crore",
  "50 Crore – 100 Crore",
];

const RENT_BUDGETS = [
  "₹10,000 – ₹20,000 / month",
  "₹20,000 – ₹30,000 / month",
  "₹30,000 – ₹40,000 / month",
  "₹40,000 – ₹50,000 / month",
  "₹50,000 – ₹75,000 / month",
  "₹75,000 – ₹1 Lakh / month",
  "₹1 Lakh – ₹2 Lakhs / month",
  "₹2 Lakhs – ₹5 Lakhs / month",
  "₹5 Lakhs – ₹10 Lakhs / month",
  "₹10 Lakhs – ₹25 Lakhs / month",
  "₹25 Lakhs – ₹50 Lakhs / month",
];

const TIME_SLOTS = [
  "9:00 AM – 10:00 AM",
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 1:00 PM",
  "1:00 PM – 2:00 PM",
  "2:00 PM – 3:00 PM",
  "3:00 PM – 4:00 PM",
  "4:00 PM – 5:00 PM",
  "5:00 PM – 6:00 PM",
];

function formatTs(ts: bigint) {
  try {
    return new Date(Number(ts / 1_000_000n)).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function sectionLabel(s: InquirySection) {
  if (s === InquirySection.buySell) return "Buy/Sell";
  if (s === InquirySection.rental) return "Rental";
  return "Other";
}

// ── Area Selector ──────────────────────────────────────────────────────────────
function AreaField({
  city,
  value,
  onChange,
  ocidPrefix,
}: {
  city: string;
  value: string;
  onChange: (v: string) => void;
  ocidPrefix: string;
}) {
  const areas = AREA_MAP[city];
  if (!city) return <Input disabled placeholder="Select a city first" />;
  if (areas)
    return (
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger data-ocid={`${ocidPrefix}.select`}>
          <SelectValue placeholder="Select area / locality" />
        </SelectTrigger>
        <SelectContent>
          {areas.map((a) => (
            <SelectItem key={a} value={a}>
              {a}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  return (
    <Input
      data-ocid={`${ocidPrefix}.input`}
      placeholder="Enter area / locality"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// ── Search Form ────────────────────────────────────────────────────────────────
function SearchForm({ section }: { section: InquirySection }) {
  const isRental = section === InquirySection.rental;
  const ocid = isRental ? "rental" : "buysell";
  const budgets = isRental ? RENT_BUDGETS : BUY_BUDGETS;

  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [budget, setBudget] = useState("");
  const mut = useSubmitSearchInterest();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city || !area || !budget) {
      toast.error("Please fill all fields");
      return;
    }
    await mut.mutateAsync({ section, city, area, budgetLabel: budget });
    toast.success(
      "Your interest has been submitted! We will contact you shortly.",
    );
    setCity("");
    setArea("");
    setBudget("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium font-sans">
            <MapPin size={13} className="text-secondary" /> City
          </Label>
          <Select
            value={city}
            onValueChange={(v) => {
              setCity(v);
              setArea("");
            }}
          >
            <SelectTrigger data-ocid={`${ocid}.city.select`}>
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {CITIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium font-sans">
            <MapPin size={13} className="text-secondary" /> Area / Locality
          </Label>
          <AreaField
            city={city}
            value={area}
            onChange={setArea}
            ocidPrefix={`${ocid}.area`}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium font-sans">
          Budget Range
        </Label>
        <Select value={budget} onValueChange={setBudget}>
          <SelectTrigger data-ocid={`${ocid}.budget.select`}>
            <SelectValue placeholder="Select budget range" />
          </SelectTrigger>
          <SelectContent>
            {budgets.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button
        type="submit"
        data-ocid={`${ocid}.submit_button`}
        disabled={mut.isPending}
        className="w-full bg-primary hover:bg-navy-light text-primary-foreground font-sans font-semibold py-3"
      >
        {mut.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send size={16} className="mr-2" />
        )}
        {mut.isPending ? "Submitting..." : "Submit Interest"}
      </Button>
    </form>
  );
}

// ── Public Inquiry Feed ────────────────────────────────────────────────────────
function PublicInquiryFeed({ section }: { section: InquirySection }) {
  const { data, isLoading } = usePublicInquiries(section);

  if (isLoading)
    return (
      <div className="space-y-3" data-ocid="inquiries.loading_state">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    );

  if (!data || data.length === 0)
    return (
      <div
        data-ocid="inquiries.empty_state"
        className="text-center py-8 text-muted-foreground font-sans"
      >
        <MessageSquare className="mx-auto mb-3 opacity-30" size={36} />
        <p>No public inquiries yet. Be the first!</p>
      </div>
    );

  return (
    <div className="space-y-4">
      {data.map((inq, i) => (
        <InquiryCard key={String(inq.id)} inquiry={inq} index={i + 1} />
      ))}
    </div>
  );
}

function InquiryCard({
  inquiry: inq,
  index,
}: { inquiry: Inquiry; index: number }) {
  const ocid = `inquiry.item.${index}`;
  return (
    <motion.div
      data-ocid={ocid}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg p-4 shadow-card border border-border"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold font-sans text-foreground">
            {inq.customerName}
          </p>
          <p className="text-xs text-muted-foreground font-sans mt-0.5">
            {formatTs(inq.timestamp)}
          </p>
        </div>
        <Badge variant="outline" className="text-xs shrink-0">
          {sectionLabel(inq.section)}
        </Badge>
      </div>
      <p className="mt-2 text-sm text-foreground/80 font-sans">{inq.message}</p>
      {inq.adminReply && (
        <div className="mt-3 p-3 bg-secondary/10 rounded-md border-l-2 border-secondary">
          <p className="text-xs font-semibold text-secondary-foreground font-sans mb-1">
            💬 Broker's Response
          </p>
          <p className="text-sm text-foreground font-sans">{inq.adminReply}</p>
        </div>
      )}
    </motion.div>
  );
}

// ── Inquiry Form ───────────────────────────────────────────────────────────────
function InquiryForm({ section }: { section: InquirySection }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const mut = useSubmitInquiry();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !contact || !message) {
      toast.error("Please fill all fields");
      return;
    }
    await mut.mutateAsync({
      customerName: name,
      contactInfo: contact,
      message,
      isPublic,
      section,
    });
    toast.success("Inquiry submitted successfully!");
    setName("");
    setContact("");
    setMessage("");
    setIsPublic(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="font-sans text-sm font-medium">Your Name</Label>
          <Input
            data-ocid="inquiry.name.input"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="font-sans text-sm font-medium">Phone / Email</Label>
          <Input
            data-ocid="inquiry.contact.input"
            placeholder="Contact info"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="font-sans text-sm font-medium">
          Your Message / Requirement
        </Label>
        <Textarea
          data-ocid="inquiry.message.textarea"
          placeholder="Describe your property requirement or query..."
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-3 py-2">
        <Switch
          data-ocid="inquiry.visibility.switch"
          checked={isPublic}
          onCheckedChange={setIsPublic}
          id="visibility"
        />
        <Label
          htmlFor="visibility"
          className="flex items-center gap-1.5 cursor-pointer font-sans text-sm"
        >
          {isPublic ? (
            <Eye size={14} className="text-primary" />
          ) : (
            <EyeOff size={14} className="text-muted-foreground" />
          )}
          {isPublic
            ? "Public (visible to all)"
            : "Private (only owner can see)"}
        </Label>
      </div>
      <Button
        type="submit"
        data-ocid="inquiry.submit_button"
        disabled={mut.isPending}
        className="w-full bg-primary hover:bg-navy-light text-primary-foreground font-sans font-semibold"
      >
        {mut.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send size={16} className="mr-2" />
        )}
        {mut.isPending ? "Submitting..." : "Send Inquiry"}
      </Button>
    </form>
  );
}

// ── Booking Form ───────────────────────────────────────────────────────────────
function BookingForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [notes, setNotes] = useState("");
  const mut = useSubmitBooking();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !contact || !date || !timeSlot) {
      toast.error("Please fill all required fields");
      return;
    }
    await mut.mutateAsync({
      customerName: name,
      contactInfo: contact,
      date,
      timeSlot,
      notes: notes || null,
    });
    toast.success("Meeting booked! We will confirm shortly.");
    setName("");
    setContact("");
    setDate("");
    setTimeSlot("");
    setNotes("");
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="font-sans text-sm font-medium">Your Name *</Label>
          <Input
            data-ocid="booking.name.input"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="font-sans text-sm font-medium">
            Phone / Email *
          </Label>
          <Input
            data-ocid="booking.contact.input"
            placeholder="Contact info"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 font-sans text-sm font-medium">
            <Calendar size={13} className="text-secondary" /> Visit Date *
          </Label>
          <Input
            data-ocid="booking.date.input"
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="font-sans"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 font-sans text-sm font-medium">
            <Clock size={13} className="text-secondary" /> Time Slot *
          </Label>
          <Select value={timeSlot} onValueChange={setTimeSlot}>
            <SelectTrigger data-ocid="booking.timeslot.select">
              <SelectValue placeholder="Choose a time slot" />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="font-sans text-sm font-medium">
          Notes (optional)
        </Label>
        <Textarea
          data-ocid="booking.notes.textarea"
          placeholder="Any specific requirements or questions for the visit..."
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        data-ocid="booking.submit_button"
        disabled={mut.isPending}
        className="w-full bg-primary hover:bg-navy-light text-primary-foreground font-sans font-semibold"
      >
        {mut.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Calendar size={16} className="mr-2" />
        )}
        {mut.isPending ? "Booking..." : "Book a Visit"}
      </Button>
    </form>
  );
}

// ── Home Page ──────────────────────────────────────────────────────────────────
function HomePage({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { data: settings } = useSiteSettings();
  const heroTitle = settings?.heroTitle ?? "DIVYA PROPERTIES";
  const heroSubtitle =
    settings?.heroSubtitle ??
    "Your Trusted Real Estate Partner in Kutch, Gujarat";

  const features = [
    {
      icon: Building2,
      title: "Premium Properties",
      desc: "Handpicked residences and commercial spaces across Kutch",
    },
    {
      icon: Shield,
      title: "Trusted Brokerage",
      desc: "Over a decade of trusted service in Gandhidham & Adipur",
    },
    {
      icon: Star,
      title: "Expert Guidance",
      desc: "Professional advice from property search to final registry",
    },
    {
      icon: Users,
      title: "2000+ Happy Clients",
      desc: "Building dreams and strong communities across Gujarat",
    },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-bg.dim_1600x900.jpg')",
          }}
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-gold font-sans text-sm font-semibold tracking-[0.25em] uppercase mb-4">
              Kutch • Gujarat • India
            </p>
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-white leading-tight mb-4">
              {heroTitle}
            </h1>
            <p className="font-sans text-lg md:text-xl text-white/85 max-w-2xl mx-auto mb-8 leading-relaxed">
              {heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                data-ocid="hero.buy_button"
                onClick={() => onNavigate("buysell")}
                className="bg-secondary hover:bg-gold text-secondary-foreground font-sans font-semibold px-8 py-3 text-base shadow-gold"
              >
                Explore Buy / Sell
              </Button>
              <Button
                data-ocid="hero.rental_button"
                variant="outline"
                onClick={() => onNavigate("rental")}
                className="border-white/60 text-white hover:bg-white/10 font-sans font-semibold px-8 py-3 text-base"
              >
                Browse Rentals
              </Button>
            </div>
          </motion.div>
        </div>
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 flex flex-col items-center gap-1 animate-bounce">
          <div className="w-0.5 h-8 bg-white/40 rounded-full" />
        </div>
      </section>

      {/* Announcement Banner */}
      {settings?.announcementText && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-secondary text-secondary-foreground px-4 py-3 text-center font-sans text-sm font-medium"
        >
          📢 {settings.announcementText}
        </motion.div>
      )}

      {/* Features */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-2">
              Why Choose Us
            </p>
            <h2 className="font-serif text-4xl font-bold text-foreground">
              Your Kutch Property Experts
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="text-center p-6 border-0 shadow-card hover:shadow-card-hover transition-shadow">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <f.icon className="text-primary" size={26} />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-foreground mb-2">
                    {f.title}
                  </h3>
                  <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                    {f.desc}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tab: "buysell",
                icon: Home,
                label: "Buy / Sell Property",
                desc: "Browse & register interest for properties starting ₹10 Lakhs",
                color: "bg-primary",
              },
              {
                tab: "rental",
                icon: Building2,
                label: "Rental Properties",
                desc: "Find rental homes & offices from ₹10,000/month onwards",
                color: "bg-navy-dark",
              },
              {
                tab: "other",
                icon: MessageSquare,
                label: "Inquiry & Visits",
                desc: "Send a personal inquiry or book a site visit with us",
                color: "bg-secondary",
              },
            ].map((item) => (
              <motion.button
                key={item.tab}
                data-ocid={`home.${item.tab}.card`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(item.tab)}
                className={`${item.color} text-white rounded-xl p-6 text-left w-full shadow-card hover:shadow-card-hover transition-all`}
              >
                <item.icon size={28} className="mb-3 opacity-90" />
                <h3 className="font-serif text-xl font-bold mb-2">
                  {item.label}
                </h3>
                <p className="font-sans text-sm opacity-80 leading-relaxed">
                  {item.desc}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Quotes */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-2">
              Words of Trust
            </p>
            <h2 className="font-serif text-3xl font-bold text-foreground">
              Why Divya Properties?
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "Trust me — you are in the best hands. We know every lane, every plot, every deal in Kutch.",
                author: "Divya Properties Promise",
              },
              {
                quote:
                  "Your dream home is just one conversation away. We make sure you never settle for less than the best.",
                author: "Our Commitment to You",
              },
              {
                quote:
                  "We don't just find properties — we find the perfect match for your life, budget, and future.",
                author: "A Decade of Excellence",
              },
            ].map((item) => (
              <motion.div
                key={item.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-card border-l-4 border-secondary"
              >
                <p className="font-serif text-lg text-foreground leading-relaxed mb-4 italic">
                  "{item.quote}"
                </p>
                <p className="font-sans text-sm font-semibold text-secondary uppercase tracking-wide">
                  — {item.author}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

// ── Buy/Sell Page ──────────────────────────────────────────────────────────────
function BuySellPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div>
        <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-1">
          Explore Properties
        </p>
        <h2 className="font-serif text-4xl font-bold text-foreground">
          Buy / Sell Property
        </h2>
        <p className="font-sans text-muted-foreground mt-2">
          Tell us your requirement and our expert brokers will assist you.
        </p>
      </div>
      <Card className="shadow-card border-0">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Home size={20} className="text-secondary" /> Search Property
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SearchForm section={InquirySection.buySell} />
        </CardContent>
      </Card>
      <div>
        <h3 className="font-serif text-2xl font-bold text-foreground mb-4">
          Community Inquiries
        </h3>
        <PublicInquiryFeed section={InquirySection.buySell} />
      </div>
    </div>
  );
}

// ── Rental Page ────────────────────────────────────────────────────────────────
function RentalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div>
        <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-1">
          Find Your Home
        </p>
        <h2 className="font-serif text-4xl font-bold text-foreground">
          Rental Properties
        </h2>
        <p className="font-sans text-muted-foreground mt-2">
          Discover rental homes, flats, and offices in Kutch.
        </p>
      </div>

      <Card className="shadow-card border-0">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Building2 size={20} className="text-secondary" /> Search Rental
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SearchForm section={InquirySection.rental} />
        </CardContent>
      </Card>
      <div>
        <h3 className="font-serif text-2xl font-bold text-foreground mb-4">
          Community Inquiries
        </h3>
        <PublicInquiryFeed section={InquirySection.rental} />
      </div>
    </div>
  );
}

// ── Other Page ─────────────────────────────────────────────────────────────────
function OtherPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div>
        <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-1">
          Get in Touch
        </p>
        <h2 className="font-serif text-4xl font-bold text-foreground">
          Inquiries & Visits
        </h2>
        <p className="font-sans text-muted-foreground mt-2">
          Send a direct inquiry or schedule a property visit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card border-0">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <MessageSquare size={20} className="text-secondary" /> Send
              Inquiry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InquiryForm section={InquirySection.other} />
          </CardContent>
        </Card>

        <Card className="shadow-card border-0">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Calendar size={20} className="text-secondary" /> Book a Visit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BookingForm />
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="font-serif text-2xl font-bold text-foreground mb-4">
          Community Inquiries
        </h3>
        <PublicInquiryFeed section={InquirySection.other} />
      </div>
    </div>
  );
}

// ── Owner Profile Page ─────────────────────────────────────────────────────────
function OwnerProfilePage() {
  const { data: profile, isLoading } = useOwnerProfile();

  if (isLoading)
    return (
      <div
        className="max-w-2xl mx-auto px-4 py-10 space-y-4"
        data-ocid="profile.loading_state"
      >
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );

  const p = profile ?? {
    ownerName: "Divya Mehta",
    businessName: "DIVYA PROPERTIES",
    description:
      "Welcome to Divya Properties – your most trusted real estate partner in Kutch, Gujarat. With over a decade of experience serving families and investors across Gandhidham, Adipur, Bhuj, and the entire Kutch district, we bring unmatched local expertise, transparent dealings, and a personal touch to every transaction.",
    email: "contact@divyaproperties.in",
    address: "Sector 8, Gandhidham, Kutch, Gujarat – 370201",
    phone: "+91 98765 43210",
    profileImageUrl: undefined,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-1">
          About Us
        </p>
        <h2 className="font-serif text-4xl font-bold text-foreground">
          Owner Profile
        </h2>
      </div>
      <Card className="shadow-card-hover border-0 overflow-hidden">
        <div className="bg-primary h-24" />
        <CardContent className="pt-0 pb-8 px-6 md:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-12 mb-6">
            <div className="w-24 h-24 rounded-2xl bg-secondary border-4 border-white shadow-lg flex items-center justify-center shrink-0 overflow-hidden">
              {p.profileImageUrl ? (
                <img
                  src={p.profileImageUrl}
                  alt={p.ownerName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={36} className="text-white" />
              )}
            </div>
            <div className="pb-1">
              <h3 className="font-serif text-2xl font-bold text-foreground">
                {p.ownerName}
              </h3>
              <p className="font-sans text-muted-foreground text-sm">
                {p.businessName}
              </p>
            </div>
          </div>

          <p className="font-sans text-foreground/80 leading-relaxed mb-6">
            {p.description}
          </p>
          <Separator className="my-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={`tel:${p.phone}`}
              data-ocid="profile.phone.link"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/60 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Phone size={16} className="text-primary" />
              </div>
              <div>
                <p className="font-sans text-xs text-muted-foreground">Phone</p>
                <p className="font-sans font-semibold text-foreground group-hover:text-primary transition-colors">
                  {p.phone}
                </p>
              </div>
            </a>
            <a
              href={`mailto:${p.email}`}
              data-ocid="profile.email.link"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/60 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail size={16} className="text-primary" />
              </div>
              <div>
                <p className="font-sans text-xs text-muted-foreground">Email</p>
                <p className="font-sans font-semibold text-foreground group-hover:text-primary transition-colors">
                  {p.email}
                </p>
              </div>
            </a>
            <div className="flex items-center gap-3 p-3 rounded-lg sm:col-span-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <MapPin size={16} className="text-primary" />
              </div>
              <div>
                <p className="font-sans text-xs text-muted-foreground">
                  Address
                </p>
                <p className="font-sans font-semibold text-foreground">
                  {p.address}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ── Admin Panel ────────────────────────────────────────────────────────────────
function AdminPanel() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <p className="font-sans text-secondary text-sm font-semibold tracking-widest uppercase mb-1">
          Administration
        </p>
        <h2 className="font-serif text-4xl font-bold text-foreground flex items-center gap-2">
          <Shield size={28} className="text-primary" /> Admin Panel
        </h2>
      </div>
      <Tabs defaultValue="settings">
        <TabsList className="mb-6 flex-wrap h-auto gap-1 bg-muted/60">
          <TabsTrigger
            data-ocid="admin.settings.tab"
            value="settings"
            className="font-sans"
          >
            <Settings size={14} className="mr-1.5" /> Site Settings
          </TabsTrigger>
          <TabsTrigger
            data-ocid="admin.profile.tab"
            value="profile"
            className="font-sans"
          >
            <User size={14} className="mr-1.5" /> Owner Profile
          </TabsTrigger>
          <TabsTrigger
            data-ocid="admin.inquiries.tab"
            value="inquiries"
            className="font-sans"
          >
            <MessageSquare size={14} className="mr-1.5" /> All Inquiries
          </TabsTrigger>
          <TabsTrigger
            data-ocid="admin.bookings.tab"
            value="bookings"
            className="font-sans"
          >
            <Calendar size={14} className="mr-1.5" /> Bookings
          </TabsTrigger>
          <TabsTrigger
            data-ocid="admin.interests.tab"
            value="interests"
            className="font-sans"
          >
            <Star size={14} className="mr-1.5" /> Search Interests
          </TabsTrigger>
        </TabsList>
        <TabsContent value="settings">
          <AdminSiteSettings />
        </TabsContent>
        <TabsContent value="profile">
          <AdminOwnerProfile />
        </TabsContent>
        <TabsContent value="inquiries">
          <AdminInquiries />
        </TabsContent>
        <TabsContent value="bookings">
          <AdminBookings />
        </TabsContent>
        <TabsContent value="interests">
          <AdminSearchInterests />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AdminSiteSettings() {
  const { data } = useSiteSettings();
  const mut = useSaveSiteSettings();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [synced, setSynced] = useState(false);

  if (data && !synced) {
    setTitle((data as SiteSettings).heroTitle ?? "");
    setSubtitle((data as SiteSettings).heroSubtitle ?? "");
    setAnnouncement((data as SiteSettings).announcementText ?? "");
    setSynced(true);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const settings: SiteSettings = { heroTitle: title, heroSubtitle: subtitle };
    if (announcement) settings.announcementText = announcement;
    await mut.mutateAsync(settings);
    toast.success("Site settings saved!");
  }

  return (
    <Card className="shadow-card border-0">
      <CardHeader>
        <CardTitle className="font-serif text-xl">Site Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">Hero Title</Label>
            <Input
              data-ocid="admin.hero_title.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="DIVYA PROPERTIES"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">
              Hero Subtitle
            </Label>
            <Input
              data-ocid="admin.hero_subtitle.input"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Your Trusted Real Estate Partner in Kutch, Gujarat"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">
              Announcement Banner (optional)
            </Label>
            <Textarea
              data-ocid="admin.announcement.textarea"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="Special offer or announcement..."
              rows={2}
            />
          </div>
          <Button
            data-ocid="admin.settings.save_button"
            type="submit"
            disabled={mut.isPending}
            className="bg-primary text-primary-foreground font-sans"
          >
            {mut.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save Settings
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function AdminOwnerProfile() {
  const { data } = useOwnerProfile();
  const mut = useSaveOwnerProfile();
  const [form, setForm] = useState<OwnerProfile>({
    ownerName: "",
    businessName: "",
    description: "",
    email: "",
    address: "",
    phone: "",
    profileImageUrl: "",
  });
  const [synced, setSynced] = useState(false);

  if (data && !synced) {
    setForm({ ...data, profileImageUrl: data.profileImageUrl ?? "" });
    setSynced(true);
  }

  function set(k: keyof OwnerProfile, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const profile: OwnerProfile = { ...form };
    if (!form.profileImageUrl) profile.profileImageUrl = undefined;
    await mut.mutateAsync(profile);
    toast.success("Owner profile saved!");
  }

  return (
    <Card className="shadow-card border-0">
      <CardHeader>
        <CardTitle className="font-serif text-xl">
          Owner Profile Editor
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-sans text-sm font-medium">
                Owner Name
              </Label>
              <Input
                data-ocid="admin.owner_name.input"
                value={form.ownerName}
                onChange={(e) => set("ownerName", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-sans text-sm font-medium">
                Business Name
              </Label>
              <Input
                data-ocid="admin.business_name.input"
                value={form.businessName}
                onChange={(e) => set("businessName", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-sans text-sm font-medium">Phone</Label>
              <Input
                data-ocid="admin.phone.input"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-sans text-sm font-medium">Email</Label>
              <Input
                data-ocid="admin.email.input"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">Address</Label>
            <Input
              data-ocid="admin.address.input"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">
              Profile Image URL (optional)
            </Label>
            <Input
              data-ocid="admin.profile_image.input"
              value={form.profileImageUrl}
              onChange={(e) => set("profileImageUrl", e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="space-y-1.5">
            <Label className="font-sans text-sm font-medium">
              Description / Bio
            </Label>
            <Textarea
              data-ocid="admin.description.textarea"
              rows={4}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <Button
            data-ocid="admin.profile.save_button"
            type="submit"
            disabled={mut.isPending}
            className="bg-primary text-primary-foreground font-sans"
          >
            {mut.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save Profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function AdminInquiries() {
  const { data, isLoading } = useAllInquiries();
  const replyMut = useAddAdminReply();
  const [replies, setReplies] = useState<Record<string, string>>({});

  if (isLoading)
    return (
      <div data-ocid="admin.inquiries.loading_state">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (!data || data.length === 0)
    return (
      <div
        data-ocid="admin.inquiries.empty_state"
        className="text-center py-10 text-muted-foreground font-sans"
      >
        No inquiries yet.
      </div>
    );

  return (
    <div className="space-y-4">
      {data.map((inq, i) => (
        <Card
          key={String(inq.id)}
          data-ocid={`admin.inquiry.item.${i + 1}`}
          className="shadow-card border-0"
        >
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-semibold font-sans">
                {inq.customerName}
              </span>
              <span className="text-xs text-muted-foreground font-sans">
                {inq.contactInfo}
              </span>
              <Badge
                variant={inq.isPublic ? "default" : "outline"}
                className="text-xs"
              >
                {inq.isPublic ? (
                  <Eye size={10} className="mr-1" />
                ) : (
                  <EyeOff size={10} className="mr-1" />
                )}
                {inq.isPublic ? "Public" : "Private"}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {sectionLabel(inq.section)}
              </Badge>
              <span className="text-xs text-muted-foreground ml-auto font-sans">
                {formatTs(inq.timestamp)}
              </span>
            </div>
            <p className="font-sans text-sm text-foreground/80 mb-3">
              {inq.message}
            </p>
            {inq.adminReply && (
              <div className="mb-3 p-3 bg-secondary/10 rounded-md border-l-2 border-secondary">
                <p className="text-xs font-semibold text-secondary-foreground font-sans">
                  Your Reply
                </p>
                <p className="text-sm font-sans mt-1">{inq.adminReply}</p>
              </div>
            )}
            <div className="flex gap-2">
              <Textarea
                data-ocid={`admin.reply.textarea.${i + 1}`}
                placeholder="Type offer, recommendation or reply..."
                rows={2}
                className="text-sm"
                value={replies[String(inq.id)] ?? ""}
                onChange={(e) =>
                  setReplies((prev) => ({
                    ...prev,
                    [String(inq.id)]: e.target.value,
                  }))
                }
              />
              <Button
                data-ocid={`admin.reply.submit_button.${i + 1}`}
                variant="outline"
                className="shrink-0 self-end font-sans"
                disabled={replyMut.isPending || !replies[String(inq.id)]}
                onClick={async () => {
                  const r = replies[String(inq.id)];
                  if (!r) return;
                  await replyMut.mutateAsync({ inquiryId: inq.id, reply: r });
                  setReplies((prev) => {
                    const n = { ...prev };
                    delete n[String(inq.id)];
                    return n;
                  });
                  toast.success("Reply sent!");
                }}
              >
                {replyMut.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send size={14} />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminBookings() {
  const { data, isLoading } = useAllBookings();
  const cancelMut = useCancelBooking();

  if (isLoading)
    return (
      <div data-ocid="admin.bookings.loading_state">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (!data || data.length === 0)
    return (
      <div
        data-ocid="admin.bookings.empty_state"
        className="text-center py-10 text-muted-foreground font-sans"
      >
        No bookings yet.
      </div>
    );

  return (
    <div className="space-y-4">
      {data.map((b: Booking, i: number) => (
        <Card
          key={String(b.id)}
          data-ocid={`admin.booking.item.${i + 1}`}
          className="shadow-card border-0"
        >
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold font-sans">{b.customerName}</p>
                <p className="text-sm text-muted-foreground font-sans">
                  {b.contactInfo}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm font-sans">
                  <span className="flex items-center gap-1">
                    <Calendar size={13} className="text-secondary" /> {b.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={13} className="text-secondary" /> {b.timeSlot}
                  </span>
                </div>
                {b.notes && (
                  <p className="text-sm text-foreground/70 mt-1 font-sans">
                    Notes: {b.notes}
                  </p>
                )}
              </div>
              <Button
                data-ocid={`admin.booking.delete_button.${i + 1}`}
                variant="destructive"
                size="sm"
                disabled={cancelMut.isPending}
                onClick={async () => {
                  await cancelMut.mutateAsync(b.id);
                  toast.success("Booking cancelled.");
                }}
                className="font-sans"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminSearchInterests() {
  const { data, isLoading } = useAllSearchInterests();

  if (isLoading)
    return (
      <div data-ocid="admin.interests.loading_state">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (!data || data.length === 0)
    return (
      <div
        data-ocid="admin.interests.empty_state"
        className="text-center py-10 text-muted-foreground font-sans"
      >
        No search interests yet.
      </div>
    );

  return (
    <div className="space-y-3">
      {data.map((si, i) => (
        <Card
          key={String(si.id)}
          data-ocid={`admin.interest.item.${i + 1}`}
          className="shadow-card border-0"
        >
          <CardContent className="pt-3 pb-3">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="font-sans text-xs">
                {sectionLabel(si.section)}
              </Badge>
              <span className="font-sans text-sm font-semibold">{si.city}</span>
              <span className="font-sans text-sm text-muted-foreground">
                {si.area}
              </span>
              <span className="font-sans text-sm font-medium text-secondary">
                {si.budgetLabel}
              </span>
              <span className="ml-auto text-xs text-muted-foreground font-sans">
                {formatTs(si.timestamp)}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ── Navbar ─────────────────────────────────────────────────────────────────────
function Navbar({
  activeTab,
  onNavigate,
  isAdmin,
}: {
  activeTab: string;
  onNavigate: (tab: string) => void;
  isAdmin: boolean;
}) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { key: "home", label: "Home", icon: Home },
    { key: "buysell", label: "Buy / Sell", icon: Building2 },
    { key: "rental", label: "Rental", icon: Building2 },
    { key: "other", label: "Other", icon: MessageSquare },
    { key: "profile", label: "Owner Profile", icon: User },
    ...(isAdmin ? [{ key: "admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-primary shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            type="button"
            data-ocid="nav.logo.link"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shadow-gold">
              <Building2 size={18} className="text-secondary-foreground" />
            </div>
            <div className="text-left">
              <p className="font-serif text-base font-bold text-white leading-tight">
                DIVYA PROPERTIES
              </p>
              <p className="font-sans text-[10px] text-gold leading-tight tracking-widest uppercase">
                Real Estate • Kutch
              </p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <button
                type="button"
                key={l.key}
                data-ocid={`nav.${l.key}.link`}
                onClick={() => onNavigate(l.key)}
                className={`px-3 py-1.5 rounded-md font-sans text-sm font-medium transition-all ${
                  activeTab === l.key
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Button
                data-ocid="nav.logout.button"
                variant="outline"
                size="sm"
                onClick={clear}
                className="border-white/30 text-white hover:bg-white/10 font-sans text-xs"
              >
                <LogOut size={13} className="mr-1" /> Logout
              </Button>
            ) : (
              <Button
                data-ocid="nav.login.button"
                size="sm"
                onClick={login}
                disabled={loginStatus === "logging-in"}
                className="bg-secondary hover:bg-gold text-secondary-foreground font-sans text-xs font-semibold"
              >
                {loginStatus === "logging-in" ? (
                  <Loader2 size={13} className="mr-1 animate-spin" />
                ) : (
                  <LogIn size={13} className="mr-1" />
                )}
                Login
              </Button>
            )}
            {/* Mobile toggle */}
            <button
              type="button"
              className="md:hidden text-white/80 hover:text-white p-1"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Menu"
            >
              <div className="space-y-1">
                <span className="block w-5 h-0.5 bg-current" />
                <span className="block w-5 h-0.5 bg-current" />
                <span className="block w-5 h-0.5 bg-current" />
              </div>
            </button>
          </div>
        </div>
      </div>
      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-primary border-t border-white/10 overflow-hidden"
          >
            <nav className="px-4 py-3 flex flex-col gap-1">
              {links.map((l) => (
                <button
                  type="button"
                  key={l.key}
                  data-ocid={`nav.mobile.${l.key}.link`}
                  onClick={() => {
                    onNavigate(l.key);
                    setMobileOpen(false);
                  }}
                  className={`px-3 py-2 rounded-md font-sans text-sm font-medium text-left transition-all ${
                    activeTab === l.key
                      ? "bg-white/15 text-white"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────────────
function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-dark text-white/70 py-10 px-4 mt-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-serif text-xl font-bold text-white">
              DIVYA PROPERTIES
            </p>
            <p className="font-sans text-sm mt-1">
              Real Estate • Gandhidham, Kutch, Gujarat
            </p>
          </div>
          <div className="text-center font-sans text-sm">
            <p className="text-white/50">
              © {year}. Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:text-secondary transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── App Root ───────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const { data: isAdmin } = useIsAdmin();

  function navigate(tab: string) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster richColors position="top-right" />
      <Navbar activeTab={activeTab} onNavigate={navigate} isAdmin={!!isAdmin} />
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "home" && <HomePage onNavigate={navigate} />}
            {activeTab === "buysell" && <BuySellPage />}
            {activeTab === "rental" && <RentalPage />}
            {activeTab === "other" && <OtherPage />}
            {activeTab === "profile" && <OwnerProfilePage />}
            {activeTab === "admin" && isAdmin && <AdminPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
      <Footer />
    </div>
  );
}
