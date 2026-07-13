"use client";

import { createBrowserSupabase } from "./supabase/browser";
import type { CatalogService, EditorialStatus } from "./types";

const LOCAL_KEY = "malink_catalog_services";

function dbAvailable() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function fallbackServices(): CatalogService[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFallback(list: CatalogService[]) {
  if (typeof window !== "undefined") localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

export function emptyCatalogService(): CatalogService {
  return {
    id: "",
    slug: "",
    type: "tour",
    name: "",
    description: "",
    city: "Playa del Carmen",
    duration: "",
    pricePublic: 0,
    pricePerPerson: 0,
    minPax: 1,
    maxPax: 10,
    coverImageUrl: "",
    galleryUrls: [],
    includes: [],
    notIncludes: [],
    itinerary: [],
    policies: [],
    vehicleTiers: [],
    taxiPrivate: { enabled: false },
    segment: "",
    editorialStatus: "draft",
    isFeatured: false
  };
}

export async function listCatalogServices(): Promise<CatalogService[]> {
  if (!dbAvailable()) return fallbackServices();
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.from("catalog_services").select("*").order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapCatalogService);
}

export async function getCatalogService(id: string): Promise<CatalogService | null> {
  if (!dbAvailable()) return fallbackServices().find((item) => item.id === id) ?? null;
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.from("catalog_services").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapCatalogService(data) : null;
}

export async function saveCatalogService(input: CatalogService, status?: EditorialStatus): Promise<CatalogService> {
  const service = { ...input, editorialStatus: status ?? input.editorialStatus };
  service.slug = service.slug || slugify(service.name);
  service.pricePublic = Number(service.pricePublic || service.pricePerPerson || 0);
  service.pricePerPerson = Number(service.pricePerPerson || service.pricePublic || 0);

  if (!dbAvailable()) {
    const list = fallbackServices();
    const id = service.id || `svc-${Date.now()}`;
    const next = { ...service, id, updatedAt: new Date().toISOString(), createdAt: service.createdAt || new Date().toISOString() };
    saveFallback(service.id ? list.map((item) => item.id === service.id ? next : item) : [next, ...list]);
    return next;
  }

  const supabase = createBrowserSupabase();
  const payload = toCatalogPayload(service);
  const query = service.id
    ? supabase.from("catalog_services").update(payload).eq("id", service.id).select().single()
    : supabase.from("catalog_services").insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw error;
  return mapCatalogService(data);
}

function mapCatalogService(row: any): CatalogService {
  return {
    id: row.id,
    slug: row.slug ?? "",
    type: row.type ?? "tour",
    name: row.name ?? "",
    description: row.description ?? "",
    city: row.city ?? "",
    duration: row.duration ?? "",
    pricePublic: Number(row.price_public ?? row.price_pp ?? 0),
    pricePerPerson: Number(row.price_per_person ?? row.price_pp ?? row.price_public ?? 0),
    minPax: Number(row.min_pax ?? 1),
    maxPax: Number(row.max_pax ?? 10),
    coverImageUrl: row.cover_image_url ?? "",
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    includes: Array.isArray(row.includes) ? row.includes : [],
    notIncludes: Array.isArray(row.not_includes) ? row.not_includes : [],
    itinerary: Array.isArray(row.itinerary) ? row.itinerary : [],
    policies: Array.isArray(row.policies) ? row.policies : [],
    vehicleTiers: Array.isArray(row.vehicle_tiers) ? row.vehicle_tiers : [],
    taxiPrivate: row.taxi_private ?? { enabled: false },
    segment: row.segment ?? "",
    editorialStatus: row.editorial_status ?? (row.is_published ? "published" : "draft"),
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toCatalogPayload(service: CatalogService) {
  return {
    slug: service.slug,
    type: service.type,
    name: service.name,
    description: service.description,
    city: service.city,
    duration: service.duration,
    price_public: Number(service.pricePublic || 0),
    price_per_person: Number(service.pricePerPerson || 0),
    price_pp: Number(service.pricePerPerson || service.pricePublic || 0),
    min_pax: Number(service.minPax || 1),
    max_pax: Number(service.maxPax || 10),
    cover_image_url: service.coverImageUrl,
    gallery_urls: service.galleryUrls,
    includes: service.includes,
    not_includes: service.notIncludes,
    itinerary: service.itinerary,
    policies: service.policies,
    vehicle_tiers: service.vehicleTiers,
    taxi_private: service.taxiPrivate,
    segment: service.segment,
    editorial_status: service.editorialStatus,
    is_published: service.editorialStatus === "published",
    is_featured: service.isFeatured
  };
}
