import type { BookingExtra, PartnerService, PassType, TaxiService } from "./types";

export function defaultTaxiService(): TaxiService {
  return {
    serviceName: "",
    category: "airport",
    serviceDate: "",
    pickupTime: "",
    pickupLocation: "",
    dropoffLocation: "",
    city: "",
    pax: 1,
    driverName: "",
    driverWhatsapp: "",
    taxiNumber: "",
    plates: "",
    carType: "",
    capacity: "",
    clientPrice: 0,
    partnerCost: 0,
    pendingPayment: 0,
    chargeBy: "driver",
    paymentStatus: "pending",
    paymentMethod: "cash",
    operationalNotes: "",
    locationDescription: "",
    includes: "Traslado privado\nChofer anfitrion\nSeguimiento por WhatsApp",
    excludes: "Propinas\nParadas no confirmadas\nConsumos adicionales",
    extras: [
      { name: "Agua", selected: false, price: 0 },
      { name: "Cerveza", selected: false, price: 0 },
      { name: "Nevera", selected: false, price: 0 },
      { name: "Silla para bebes", selected: false, price: 0 },
      { name: "Espacio para sillas", selected: false, price: 0 },
      { name: "Maletas extras", selected: false, price: 0 }
    ]
  };
}

export function defaultPartnerService(kind: "partner" | "in_house" = "partner"): PartnerService {
  return {
    enabled: false,
    kind,
    establishmentName: "",
    serviceName: "",
    requestedServices: "",
    locationReference: "",
    receivingPerson: "",
    partnerWhatsapp: "",
    benefit: "",
    clientPrice: 0,
    paymentMethod: "cashier",
    paymentStatus: "pending",
    partnerNotes: "",
    clientNotes: "",
    locationDescription: "",
    includes: "",
    excludes: "",
    itineraryTime: "",
    providerName: "",
    clientAddress: "",
    providerArrivalTime: "",
    responsibleContact: ""
  };
}

export function defaultBookingExtra(passType: PassType = "transfer"): BookingExtra {
  return {
    city: "",
    passType,
    sourceChannel: "manual",
    internalOwner: "",
    showClientWhatsappToDriver: false,
    taxi: defaultTaxiService(),
    partners: [defaultPartnerService(), defaultPartnerService(), defaultPartnerService(), defaultPartnerService("in_house")]
  };
}

export function normalizeBookingExtra(value: Partial<BookingExtra> | null | undefined): BookingExtra {
  const defaults = defaultBookingExtra(value?.passType ?? "transfer");
  return {
    ...defaults,
    ...value,
    taxi: { ...defaults.taxi, ...value?.taxi },
    partners: [
      { ...defaults.partners[0], ...value?.partners?.[0] },
      { ...defaults.partners[1], ...value?.partners?.[1] },
      { ...defaults.partners[2], ...value?.partners?.[2] },
      { ...defaults.partners[3], ...value?.partners?.[3] }
    ]
  };
}

export function visiblePartnerIndexes(passType: PassType) {
  if (passType === "transfer") return [];
  if (passType === "activity") return [0, 1];
  if (passType === "tour") return [0, 1, 2, 3];
  return [3];
}

export function usesTaxi(passType: PassType) {
  return passType === "transfer" || passType === "activity" || passType === "tour";
}
