"use client";

import { createBrowserSupabase } from "./supabase/browser";
import type { Booking } from "./types";
import { demoBooking } from "./mock-data";
import { generateSecureToken, generateVoucherCode } from "./voucher";
import { normalizeBookingExtra } from "./booking-defaults";

const BOOKINGS_LS_KEY = "malink_bookings";

function getLocalBookings(): Booking[] {
  if (typeof window === "undefined") return [demoBooking];
  const data = localStorage.getItem(BOOKINGS_LS_KEY);
  if (!data) {
    localStorage.setItem(BOOKINGS_LS_KEY, JSON.stringify([demoBooking]));
    return [demoBooking];
  }
  try {
    return JSON.parse(data);
  } catch {
    return [demoBooking];
  }
}

function saveLocalBookings(bookings: Booking[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(BOOKINGS_LS_KEY, JSON.stringify(bookings));
  }
}

function filterPublicBooking(booking: Booking): Booking {
  return {
    ...booking,
    totalSale: 0,
    totalCost: 0,
    paymentMethod: "",
    incidentNotes: "",
    privateNotes: "",
    client: {
      id: booking.client.id,
      fullName: booking.client.fullName,
      phone: "",
      email: "",
      language: booking.client.language,
      hotelOrAddress: booking.client.hotelOrAddress,
      roomNumber: booking.client.roomNumber,
      country: "",
      visibleNotes: booking.client.visibleNotes
    },
    items: booking.items.map(item => ({
      ...item,
      partnerName: "",
      partnerPhone: "",
      partnerCost: 0,
      salePrice: 0,
      internalNotes: ""
    })),
    driver: {
      id: "",
      name: booking.driver.name,
      phone: "",
      vehicle: booking.driver.vehicle,
      plates: ""
    },
    commissions: []
  };
}

type DbBooking = Record<string, any>;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string) {
  return Boolean(value && uuidPattern.test(value));
}

function dbAvailable() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function listBookings(): Promise<Booking[]> {
  if (!dbAvailable()) return getLocalBookings();
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, clients(*), drivers(*), booking_items(*), commissions(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapDbBooking);
}

export async function getBookingById(id: string): Promise<Booking | null> {
  if (!dbAvailable()) {
    const list = getLocalBookings();
    return list.find((b) => b.id === id) ?? null;
  }
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, clients(*), drivers(*), booking_items(*), commissions(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbBooking(data) : null;
}

export async function getPublicBookingByToken(token: string): Promise<Booking | null> {
  if (!dbAvailable()) {
    const list = getLocalBookings();
    const found = list.find((b) => b.secureToken === token) ?? null;
    return found ? filterPublicBooking(found) : null;
  }
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.rpc("get_public_pass", { pass_token: token });

  if (error) throw error;
  return data ? mapPublicPass(data) : null;
}

export async function createBookingSeed() {
  if (!dbAvailable()) {
    return {
      id: `draft-${Date.now()}`,
      voucherCode: generateVoucherCode(getLocalBookings()),
      secureToken: generateSecureToken(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  const supabase = createBrowserSupabase();
  const [{ data: voucherCode }, secureToken] = await Promise.all([
    supabase.rpc("generate_voucher_code"),
    Promise.resolve(generateSecureToken())
  ]);

  const now = new Date().toISOString();
  return {
    id: `draft-${Date.now()}`,
    voucherCode: voucherCode || generateVoucherCode([]),
    secureToken,
    createdAt: now,
    updatedAt: now
  };
}

export async function saveBooking(booking: Booking): Promise<Booking> {
  if (!dbAvailable()) {
    const list = getLocalBookings();
    const isNew = !booking.id || booking.id.startsWith("draft-") && !isUuid(booking.id);
    const id = isNew ? `bk-${Date.now()}` : booking.id;
    const voucherCode = booking.voucherCode || generateVoucherCode(list);
    
    const next: Booking = {
      ...booking,
      id,
      voucherCode,
      createdAt: booking.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    let updatedList;
    if (isNew) {
      updatedList = [next, ...list];
    } else {
      updatedList = list.map((b) => b.id === id ? next : b);
    }
    saveLocalBookings(updatedList);
    return next;
  }
  const supabase = createBrowserSupabase();
  const item = booking.items[0];
  const commission = booking.commissions[0];

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Sesion requerida.");

  const clientPayload = {
    full_name: booking.client.fullName,
    phone: booking.client.phone,
    email: booking.client.email,
    language: booking.client.language,
    hotel_or_address: booking.client.hotelOrAddress,
    extra_data: {
      roomNumber: booking.client.roomNumber,
      country: booking.client.country,
      visibleNotes: booking.client.visibleNotes
    }
  };

  const { data: client, error: clientError } = isUuid(booking.client.id)
    ? await supabase.from("clients").update(clientPayload).eq("id", booking.client.id).select().single()
    : await supabase.from("clients").insert(clientPayload).select().single();
  if (clientError) throw clientError;

  let driverId: string | null = null;
  if (booking.driver.name || booking.driver.phone || booking.driver.vehicle || booking.driver.plates) {
    const driverPayload = {
      name: booking.driver.name || "Pendiente",
      phone: booking.driver.phone,
      vehicle: booking.driver.vehicle,
      plates: booking.driver.plates,
      extra_data: {
        taxiNumber: booking.extra.taxi.taxiNumber,
        carType: booking.extra.taxi.carType,
        capacity: booking.extra.taxi.capacity
      }
    };
    const { data: driver, error: driverError } = isUuid(booking.driver.id)
      ? await supabase.from("drivers").update(driverPayload).eq("id", booking.driver.id).select().single()
      : await supabase.from("drivers").insert(driverPayload).select().single();
    if (driverError) throw driverError;
    driverId = driver.id;
  }

  const bookingPayload = {
    client_id: client.id,
    driver_id: driverId,
    voucher_code: booking.voucherCode,
    secure_token: booking.secureToken,
    status: booking.status,
    currency: booking.currency,
    total_sale: Number(item.salePrice || booking.totalSale || 0),
    total_cost: Number(item.partnerCost || booking.totalCost || 0),
    deposit_amount: Number(booking.depositAmount || 0),
    balance_due: Math.max(Number(item.salePrice || booking.totalSale || 0) - Number(booking.depositAmount || 0), 0),
    payment_status: booking.paymentStatus,
    payment_method: booking.paymentMethod,
    incident_notes: booking.incidentNotes,
    private_notes: booking.privateNotes,
    created_by: userData.user.id,
    extra_data: booking.extra
  };

  const { data: savedBooking, error: bookingError } = isUuid(booking.id)
    ? await supabase.from("bookings").update(bookingPayload).eq("id", booking.id).select().single()
    : await supabase.from("bookings").insert(bookingPayload).select().single();
  if (bookingError) throw bookingError;

  const itemPayload = {
    booking_id: savedBooking.id,
    title: item.title,
    category: item.category,
    service_date: item.serviceDate || null,
    pickup_time: item.pickupTime || null,
    pickup_location: item.pickupLocation,
    dropoff_location: item.dropoffLocation,
    pax: Number(item.pax || 1),
    public_notes: item.publicNotes,
    internal_notes: item.internalNotes,
    partner_name: item.partnerName,
    partner_phone: item.partnerPhone,
    partner_cost: Number(item.partnerCost || 0),
    sale_price: Number(item.salePrice || 0),
    extra_data: {
      taxi: booking.extra.taxi,
      partners: booking.extra.partners
    }
  };

  const { error: itemError } = isUuid(item.id)
    ? await supabase.from("booking_items").update(itemPayload).eq("id", item.id)
    : await supabase.from("booking_items").insert(itemPayload);
  if (itemError) throw itemError;

  if (commission.allyName || Number(commission.amount || 0) > 0) {
    const commissionPayload = {
      booking_id: savedBooking.id,
      ally_name: commission.allyName || "Aliado",
      ally_type: commission.allyType,
      amount: Number(commission.amount || 0),
      status: commission.status,
      notes: commission.notes
    };

    const { error: commissionError } = isUuid(commission.id)
      ? await supabase.from("commissions").update(commissionPayload).eq("id", commission.id)
      : await supabase.from("commissions").insert(commissionPayload);
    if (commissionError) throw commissionError;
  }

  const fresh = await getBookingById(savedBooking.id);
  if (!fresh) throw new Error("No se pudo leer la reserva guardada.");
  return fresh;
}

function mapDbBooking(row: DbBooking): Booking {
  const client = row.clients ?? {};
  const driver = row.drivers ?? {};
  const item = row.booking_items?.[0] ?? {};
  const commissions = row.commissions ?? [];
  const bookingExtra = normalizeBookingExtra(row.extra_data);
  const clientExtra = client.extra_data ?? {};
  const driverExtra = driver.extra_data ?? {};

  return {
    id: row.id,
    voucherCode: row.voucher_code,
    secureToken: row.secure_token,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    currency: row.currency,
    totalSale: Number(row.total_sale ?? 0),
    totalCost: Number(row.total_cost ?? 0),
    depositAmount: Number(row.deposit_amount ?? 0),
    balanceDue: Number(row.balance_due ?? 0),
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method ?? "",
    incidentNotes: row.incident_notes ?? "",
    privateNotes: row.private_notes ?? "",
    client: {
      id: client.id ?? "",
      fullName: client.full_name ?? "",
      phone: client.phone ?? "",
      email: client.email ?? "",
      language: client.language ?? "es",
      hotelOrAddress: client.hotel_or_address ?? "",
      roomNumber: clientExtra.roomNumber ?? "",
      country: clientExtra.country ?? "",
      visibleNotes: clientExtra.visibleNotes ?? ""
    },
    items: [{
      id: item.id ?? "",
      title: item.title ?? "",
      category: item.category ?? "transfer",
      serviceDate: item.service_date ?? "",
      pickupTime: item.pickup_time ? String(item.pickup_time).slice(0, 5) : "",
      pickupLocation: item.pickup_location ?? "",
      dropoffLocation: item.dropoff_location ?? "",
      pax: Number(item.pax ?? 1),
      publicNotes: item.public_notes ?? "",
      internalNotes: item.internal_notes ?? "",
      partnerName: item.partner_name ?? "",
      partnerPhone: item.partner_phone ?? "",
      partnerCost: Number(item.partner_cost ?? 0),
      salePrice: Number(item.sale_price ?? 0)
    }],
    driver: {
      id: driver.id ?? "",
      name: driver.name ?? "",
      phone: driver.phone ?? "",
      vehicle: driver.vehicle ?? "",
      plates: driver.plates ?? "",
    },
    commissions: commissions.length ? commissions.map((commission: DbBooking) => ({
      id: commission.id,
      allyName: commission.ally_name,
      allyType: commission.ally_type ?? "",
      amount: Number(commission.amount ?? 0),
      status: commission.status,
      notes: commission.notes ?? ""
    })) : [{
      id: "",
      allyName: "",
      allyType: "",
      amount: 0,
      status: "pending",
      notes: ""
    }],
    extra: {
      ...bookingExtra,
      taxi: {
        ...bookingExtra.taxi,
        driverName: bookingExtra.taxi.driverName || driver.name || "",
        driverWhatsapp: bookingExtra.taxi.driverWhatsapp || driver.phone || "",
        plates: bookingExtra.taxi.plates || driver.plates || "",
        carType: bookingExtra.taxi.carType || driverExtra.carType || driver.vehicle || "",
        taxiNumber: bookingExtra.taxi.taxiNumber || driverExtra.taxiNumber || "",
        capacity: bookingExtra.taxi.capacity || driverExtra.capacity || ""
      }
    }
  };
}

function mapPublicPass(payload: any): Booking {
  const publicItems = Array.isArray(payload.items) && payload.items.length
    ? payload.items
    : (payload.item ? [payload.item] : []);
  return {
    id: payload.id,
    voucherCode: payload.voucher_code,
    secureToken: payload.secure_token,
    status: payload.status,
    createdAt: payload.created_at ?? "",
    updatedAt: payload.updated_at ?? "",
    currency: payload.currency ?? "MXN",
    totalSale: 0,
    totalCost: 0,
    depositAmount: Number(payload.deposit_amount ?? 0),
    balanceDue: Number(payload.balance_due ?? 0),
    paymentStatus: payload.payment_status ?? "pending",
    paymentMethod: "",
    incidentNotes: "",
    privateNotes: "",
    client: {
      id: payload.client?.id ?? "",
      fullName: payload.client?.full_name ?? "",
      phone: "",
      email: "",
      language: payload.client?.language ?? "es",
      hotelOrAddress: payload.client?.hotel_or_address ?? "",
      roomNumber: payload.client?.room_number ?? "",
      country: "",
      visibleNotes: payload.client?.visible_notes ?? ""
    },
    items: (publicItems.length ? publicItems : [{}]).map((item: any) => ({
      id: item?.id ?? "",
      title: item?.title ?? "",
      category: item?.category ?? "transfer",
      serviceDate: item?.service_date ?? "",
      pickupTime: item?.pickup_time ? String(item.pickup_time).slice(0, 5) : "",
      pickupLocation: item?.pickup_location ?? "",
      dropoffLocation: item?.dropoff_location ?? "",
      pax: Number(item?.pax ?? 1),
      publicNotes: item?.public_notes ?? "",
      internalNotes: "",
      partnerName: "",
      partnerPhone: "",
      partnerCost: 0,
      salePrice: 0
    })),
    driver: {
      id: "",
      name: payload.driver?.name ?? "",
      phone: "",
      vehicle: payload.driver?.vehicle ?? "",
      plates: ""
    },
    commissions: []
    ,
    extra: normalizeBookingExtra(payload.extra_data)
  };
}
