export const bookingStatuses = [
  "draft",
  "preconfirmed",
  "pending_driver",
  "pending_partner",
  "confirmed",
  "pass_issued",
  "sent",
  "in_progress",
  "completed",
  "cancelled",
  "incident"
] as const;

export type BookingStatus = (typeof bookingStatuses)[number];
export type PassType = "transfer" | "activity" | "tour" | "in_house";
export type SourceChannel = "whatsapp" | "messenger" | "email" | "manual" | "partner" | "hotel";
export type ServicePaymentStatus = "pending" | "paid" | "partial" | "courtesy";
export type ChargeBy = "driver" | "partner" | "establishment" | "in_house_provider" | "malink" | "already_paid" | "pending";
export type ServicePaymentMethod = "cash" | "card" | "transfer" | "cashier" | "already_paid" | "courtesy" | "pending";

export type TransferExtra = {
  name: string;
  selected: boolean;
  price: number;
};

export type Client = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  language: "es" | "en";
  hotelOrAddress: string;
  roomNumber: string;
  country: string;
  visibleNotes: string;
};

export type BookingItem = {
  id: string;
  title: string;
  category: "transfer" | "tour" | "experience" | "in_house" | "other";
  serviceDate: string;
  pickupTime: string;
  pickupLocation: string;
  dropoffLocation: string;
  pax: number;
  publicNotes: string;
  internalNotes: string;
  partnerName: string;
  partnerPhone: string;
  partnerCost: number;
  salePrice: number;
};

export type TaxiService = {
  serviceName: string;
  category: "airport" | "city" | "tour" | "activity" | "in_house" | "special";
  serviceDate: string;
  pickupTime: string;
  pickupLocation: string;
  dropoffLocation: string;
  city: string;
  pax: number;
  driverName: string;
  driverWhatsapp: string;
  taxiNumber: string;
  plates: string;
  carType: string;
  capacity: string;
  clientPrice: number;
  partnerCost: number;
  pendingPayment: number;
  chargeBy: ChargeBy;
  paymentStatus: ServicePaymentStatus;
  paymentMethod: ServicePaymentMethod;
  operationalNotes: string;
  locationDescription: string;
  includes: string;
  excludes: string;
  extras: TransferExtra[];
};

export type PartnerService = {
  enabled: boolean;
  kind: "partner" | "in_house";
  establishmentName: string;
  serviceName: string;
  requestedServices: string;
  locationReference: string;
  receivingPerson: string;
  partnerWhatsapp: string;
  benefit: string;
  clientPrice: number;
  paymentMethod: ServicePaymentMethod;
  paymentStatus: ServicePaymentStatus;
  partnerNotes: string;
  clientNotes: string;
  locationDescription: string;
  includes: string;
  excludes: string;
  itineraryTime: string;
  providerName: string;
  clientAddress: string;
  providerArrivalTime: string;
  responsibleContact: string;
};

export type BookingExtra = {
  city: string;
  passType: PassType;
  sourceChannel: SourceChannel;
  internalOwner: string;
  showClientWhatsappToDriver: boolean;
  taxi: TaxiService;
  partners: PartnerService[];
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plates: string;
};

export type Commission = {
  id: string;
  allyName: string;
  allyType: string;
  amount: number;
  status: "pending" | "paid" | "cancelled";
  notes: string;
};

export type PaymentStatus = "pending" | "partial" | "paid" | "refunded";

export type Booking = {
  id: string;
  voucherCode: string;
  secureToken: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  client: Client;
  items: BookingItem[];
  driver: Driver;
  commissions: Commission[];
  currency: "MXN" | "USD";
  totalSale: number;
  totalCost: number;
  depositAmount: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  incidentNotes: string;
  privateNotes: string;
  extra: BookingExtra;
};

export type BookingFormInput = Omit<Booking, "id" | "voucherCode" | "secureToken" | "createdAt" | "updatedAt">;

export type TourTemplate = {
  id: string;
  title: string;
  category: "transfer" | "tour" | "experience" | "in_house" | "other";
  description: string;
  itinerary: string[];
  salePrice: number;
  partnerCost: number;
  currency: "MXN" | "USD";
  capacityMin: number;
  capacityMax: number;
  whatsIncluded: string[];
  whatsNotIncluded: string[];
  images: string[];
  duration: string;
  meetingPoint: string;
  languages: string[];
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type EditorialStatus = "draft" | "published" | "paused" | "archived";

export type CatalogService = {
  id: string;
  slug: string;
  type: "transfer" | "tour" | "activity" | "inhouse" | "experience" | "other";
  name: string;
  description: string;
  city: string;
  duration: string;
  pricePublic: number;
  pricePerPerson: number;
  minPax: number;
  maxPax: number;
  coverImageUrl: string;
  galleryUrls: string[];
  includes: string[];
  notIncludes: string[];
  itinerary: string[];
  policies: string[];
  vehicleTiers: any[];
  taxiPrivate: Record<string, any>;
  segment: string;
  editorialStatus: EditorialStatus;
  isFeatured: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Ally = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  allyType: string;
  level: string;
  city: string;
  location: string;
  phone: string;
  hours: string;
  description: string;
  contactName: string;
  coverImageUrl: string;
  galleryUrls: string[];
  services: any[];
  taxiPrivate: Record<string, any>;
  includes: string[];
  editorialStatus: EditorialStatus;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
};
