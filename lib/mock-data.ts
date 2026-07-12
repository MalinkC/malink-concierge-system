import type { Booking } from "./types";
import { defaultBookingExtra } from "./booking-defaults";

export const demoBooking: Booking = {
  id: "demo-booking",
  voucherCode: "MLK-260626-0001",
  secureToken: "demo-pass-token",
  status: "sent",
  createdAt: "2026-06-26T10:00:00.000Z",
  updatedAt: "2026-06-26T10:00:00.000Z",
  currency: "MXN",
  totalSale: 2400,
  totalCost: 1500,
  depositAmount: 1200,
  balanceDue: 1200,
  paymentStatus: "partial",
  paymentMethod: "Transferencia",
  incidentNotes: "",
  privateNotes: "Confirmar llegada del vuelo antes de asignar unidad final.",
  client: {
    id: "client-demo",
    fullName: "Cliente Demo",
    phone: "+52 984 153 6885",
    email: "cliente@example.com",
    language: "es",
    hotelOrAddress: "Hotel en Playa del Carmen",
    roomNumber: "1204",
    country: "Mexico",
    visibleNotes: "Presentar identificacion al abordar."
  },
  items: [
    {
      id: "item-demo",
      title: "Traslado privado Aeropuerto Cancun",
      category: "transfer",
      serviceDate: "2026-07-01",
      pickupTime: "11:30",
      pickupLocation: "Aeropuerto Internacional de Cancun, Terminal 3",
      dropoffLocation: "Playa del Carmen Centro",
      pax: 4,
      publicNotes: "Tu conductor esperara con letrero Malink Pass.",
      internalNotes: "Revisar si trae equipaje grande.",
      partnerName: "Aliado Transporte Riviera",
      partnerPhone: "+52 984 000 0000",
      partnerCost: 1500,
      salePrice: 2400
    }
  ],
  driver: {
    id: "driver-demo",
    name: "Pendiente por asignar",
    phone: "",
    vehicle: "Van privada",
    plates: ""
  },
  commissions: [
    {
      id: "commission-demo",
      allyName: "Hotel aliado",
      allyType: "hotel",
      amount: 240,
      status: "pending",
      notes: "10% sobre venta neta"
    }
  ],
  extra: {
    ...defaultBookingExtra("transfer"),
    city: "Playa del Carmen",
    passType: "transfer",
    sourceChannel: "manual",
    taxi: {
      ...defaultBookingExtra("transfer").taxi,
      serviceName: "Traslado privado Aeropuerto Cancun",
      serviceDate: "2026-07-01",
      pickupTime: "11:30",
      pickupLocation: "Aeropuerto Internacional de Cancun, Terminal 3",
      dropoffLocation: "Playa del Carmen Centro",
      city: "Playa del Carmen",
      pax: 4,
      driverName: "Pendiente por asignar",
      carType: "Van privada",
      clientPrice: 2400,
      partnerCost: 1500,
      pendingPayment: 1200,
      chargeBy: "driver",
      paymentStatus: "partial",
      paymentMethod: "cash",
      operationalNotes: "Confirmar llegada del vuelo antes de asignar unidad final."
    }
  }
};
