"use client";

import { createBrowserSupabase } from "./supabase/browser";
import type { TourTemplate } from "./types";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string) {
  return Boolean(value && uuidPattern.test(value));
}

function dbAvailable() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

const LOCAL_STORAGE_KEY = "malink_tour_templates";

const demoTemplates: TourTemplate[] = [
  {
    id: "temp-transfer-1",
    title: "Traslado Privado Aeropuerto Cancún a Playa del Carmen",
    category: "transfer",
    description: "Servicio de transporte privado premium en van ejecutiva desde el Aeropuerto Internacional de Cancún hasta tu hotel, villa o condominio en Playa del Carmen.",
    itinerary: [
      "Módulo de Bienvenida en el Aeropuerto (T2, T3 o T4)",
      "Recepción y bebidas de cortesía",
      "Trayecto directo por la Autopista Federal 307",
      "Llegada y asistencia con equipaje en tu Lobby"
    ],
    salePrice: 1450,
    partnerCost: 900,
    currency: "MXN",
    capacityMin: 1,
    capacityMax: 8,
    whatsIncluded: [
      "Van privada con aire acondicionado",
      "Operador bilingüe profesional",
      "Bebidas frías a bordo (agua y cerveza nacional)",
      "Seguro de viajero completo",
      "Monitoreo de vuelo y peajes incluidos"
    ],
    whatsNotIncluded: [
      "Propinas para el conductor",
      "Paradas adicionales no programadas"
    ],
    images: [
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600"
    ],
    duration: "1 hora",
    meetingPoint: "Módulo exterior de transporte asignado en la terminal de llegada.",
    languages: ["es", "en"],
    active: true
  },
  {
    id: "temp-tour-1",
    title: "Tour Privado Tulum Ruinas y Cenote Escondido",
    category: "tour",
    description: "Visita guiada exclusiva en la icónica zona arqueológica de Tulum, la única ciudad maya construida frente al mar Caribe, seguida de un refrescante nado en un cenote privado rodeado de selva.",
    itinerary: [
      "Pick up en el lobby de tu hotel (8:00 AM)",
      "Recorrido histórico guiado en las Ruinas de Tulum (2 horas)",
      "Tiempo libre para fotografías en el acantilado",
      "Traslado al Cenote Sagrado semi-abierto",
      "Nado libre y snorkel en el cenote (1.5 horas)",
      "Comida regional maya y regreso al hotel"
    ],
    salePrice: 4200,
    partnerCost: 2600,
    currency: "MXN",
    capacityMin: 2,
    capacityMax: 10,
    whatsIncluded: [
      "Transportación privada viaje redondo",
      "Entradas a la zona arqueológica de Tulum",
      "Guía certificado experto en historia maya",
      "Entrada al Cenote privado y chaleco salvavidas",
      "Snacks, fruta y agua purificada durante el recorrido"
    ],
    whatsNotIncluded: [
      "Comida y bebidas en el restaurante",
      "Propinas para guías y choferes",
      "Impuesto local por uso de cámaras de video"
    ],
    images: [
      "https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1585464297275-360e322fc657?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1568402102990-bc541580b59f?auto=format&fit=crop&q=80&w=600"
    ],
    duration: "6 horas",
    meetingPoint: "Lobby del Hotel o dirección del condominio.",
    languages: ["es", "en", "fr"],
    active: true
  },
  {
    id: "temp-exp-1",
    title: "Chichén Itzá VIP & Cenote Sagrado",
    category: "experience",
    description: "Una de las Nuevas Maravillas del Mundo de forma privada. Evita las aglomeraciones con acceso temprano, un recorrido guiado exclusivo y almuerzo buffet en una hermosa casona yucateca.",
    itinerary: [
      "Pick up temprano (7:00 AM) para evitar el calor y multitudes",
      "Acceso prioritario y visita guiada en Chichén Itzá (2.5 horas)",
      "Traslado al Cenote Sagrado para nadar en sus aguas cristalinas",
      "Comida buffet típica de Yucatán en Valladolid",
      "Breve recorrido por el pintoresco centro colonial de Valladolid",
      "Regreso relajante a tu hotel"
    ],
    salePrice: 6500,
    partnerCost: 4000,
    currency: "MXN",
    capacityMin: 2,
    capacityMax: 12,
    whatsIncluded: [
      "Vehículo privado de lujo con chofer",
      "Boletos express de Chichén Itzá (sin filas)",
      "Guía arqueológico certificado de habla hispana/inglesa",
      "Entrada al Cenote con vestidores y baños",
      "Almuerzo buffet gourmet yucateco",
      "Bebidas y toallas frescas en la van"
    ],
    whatsNotIncluded: [
      "Bebidas en el restaurante del almuerzo",
      "Propinas para el staff local",
      "Souvenirs o compras personales"
    ],
    images: [
      "https://images.unsplash.com/photo-1518638150340-f706e86654de?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1568402102990-bc541580b59f?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&q=80&w=600"
    ],
    duration: "10 horas",
    meetingPoint: "Lobby del Hotel o dirección particular.",
    languages: ["es", "en"],
    active: true
  },
  {
    id: "temp-inhouse-1",
    title: "Masaje Relajante de Spa en Habitación (In-House)",
    category: "in_house",
    description: "Consiéntete sin salir de tu habitación. Llevamos camillas profesionales, aceites orgánicos, toallas y terapeutas certificados para un masaje sueco de relajación profunda de 80 minutos.",
    itinerary: [
      "Llegada y montaje de camillas con aromaterapia (15 min antes)",
      "Sesión de masaje sueco personalizado (80 minutos)",
      "Desmontaje y té de infusión relajante al finalizar"
    ],
    salePrice: 1900,
    partnerCost: 1100,
    currency: "MXN",
    capacityMin: 1,
    capacityMax: 2,
    whatsIncluded: [
      "Terapeuta profesional certificada",
      "Mesa de masaje premium, sábanas e insumos estériles",
      "Aceites esenciales calentados y aromaterapia relajante",
      "Música ambiental spa y té herbal de cortesía"
    ],
    whatsNotIncluded: [
      "Tratamientos clínicos de fisioterapia",
      "Propinas para la terapeuta"
    ],
    images: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&q=80&w=600"
    ],
    duration: "90 minutos",
    meetingPoint: "En la comodidad de tu propia habitación, villa o suite.",
    languages: ["es", "en"],
    active: true
  }
];

// Helper to initialize local storage
function getLocalTemplates(): TourTemplate[] {
  if (typeof window === "undefined") return demoTemplates;
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(demoTemplates));
    return demoTemplates;
  }
  try {
    return JSON.parse(data);
  } catch {
    return demoTemplates;
  }
}

function saveLocalTemplates(templates: TourTemplate[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(templates));
  }
}

export async function listTemplates(): Promise<TourTemplate[]> {
  if (!dbAvailable()) {
    return getLocalTemplates();
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("tour_templates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map(mapDbTemplate);
}

export async function getTemplateById(id: string): Promise<TourTemplate | null> {
  if (!dbAvailable()) {
    const list = getLocalTemplates();
    return list.find((t) => t.id === id) ?? null;
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase
    .from("tour_templates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbTemplate(data) : null;
}

export async function saveTemplate(template: TourTemplate): Promise<TourTemplate> {
  if (!dbAvailable()) {
    const list = getLocalTemplates();
    const isNew = !template.id || template.id.startsWith("temp-") && !isUuid(template.id);
    const id = isNew ? `temp-${Date.now()}` : template.id;
    
    const next: TourTemplate = {
      ...template,
      id,
      createdAt: template.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedList;
    if (isNew) {
      updatedList = [next, ...list];
    } else {
      updatedList = list.map((t) => (t.id === id ? next : t));
    }

    saveLocalTemplates(updatedList);
    return next;
  }

  const supabase = createBrowserSupabase();
  const payload = {
    title: template.title,
    category: template.category,
    description: template.description,
    itinerary: template.itinerary,
    sale_price: Number(template.salePrice || 0),
    partner_cost: Number(template.partnerCost || 0),
    currency: template.currency,
    capacity_min: Number(template.capacityMin || 1),
    capacity_max: Number(template.capacityMax || 10),
    whats_included: template.whatsIncluded,
    whats_not_included: template.whatsNotIncluded,
    images: template.images,
    duration: template.duration,
    meeting_point: template.meetingPoint,
    languages: template.languages,
    active: template.active
  };

  const { data: saved, error } = isUuid(template.id)
    ? await supabase.from("tour_templates").update(payload).eq("id", template.id).select().single()
    : await supabase.from("tour_templates").insert(payload).select().single();

  if (error) throw error;
  return mapDbTemplate(saved);
}

export async function deleteTemplate(id: string): Promise<void> {
  if (!dbAvailable()) {
    const list = getLocalTemplates();
    const updated = list.filter((t) => t.id !== id);
    saveLocalTemplates(updated);
    return;
  }

  const supabase = createBrowserSupabase();
  const { error } = await supabase.from("tour_templates").delete().eq("id", id);
  if (error) throw error;
}

function mapDbTemplate(row: any): TourTemplate {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description ?? "",
    itinerary: Array.isArray(row.itinerary) ? row.itinerary : [],
    salePrice: Number(row.sale_price ?? 0),
    partnerCost: Number(row.partner_cost ?? 0),
    currency: row.currency || "MXN",
    capacityMin: Number(row.capacity_min ?? 1),
    capacityMax: Number(row.capacity_max ?? 10),
    whatsIncluded: Array.isArray(row.whats_included) ? row.whats_included : [],
    whatsNotIncluded: Array.isArray(row.whats_not_included) ? row.whats_not_included : [],
    images: Array.isArray(row.images) ? row.images : [],
    duration: row.duration ?? "",
    meetingPoint: row.meeting_point ?? "",
    languages: Array.isArray(row.languages) ? row.languages : ["es"],
    active: row.active ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
