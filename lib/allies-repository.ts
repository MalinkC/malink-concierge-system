"use client";

import { createBrowserSupabase } from "./supabase/browser";
import type { Ally, EditorialStatus } from "./types";

const LOCAL_KEY = "malink_allies";

function dbAvailable() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function fallbackAllies(): Ally[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFallback(list: Ally[]) {
  if (typeof window !== "undefined") localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

export function emptyAlly(): Ally {
  return {
    id: "",
    name: "",
    category: "",
    subcategory: "",
    allyType: "activity",
    level: "1",
    city: "Playa del Carmen",
    location: "",
    phone: "",
    hours: "",
    description: "",
    contactName: "",
    coverImageUrl: "",
    galleryUrls: [],
    services: [],
    taxiPrivate: { enabled: false },
    includes: [],
    editorialStatus: "draft",
    notes: ""
  };
}

export async function listAllies(): Promise<Ally[]> {
  if (!dbAvailable()) return fallbackAllies();
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.from("allies").select("*").order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapAlly);
}

export async function getAlly(id: string): Promise<Ally | null> {
  if (!dbAvailable()) return fallbackAllies().find((item) => item.id === id) ?? null;
  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.from("allies").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapAlly(data) : null;
}

export async function saveAlly(input: Ally, status?: EditorialStatus): Promise<Ally> {
  const ally = { ...input, editorialStatus: status ?? input.editorialStatus };

  if (!dbAvailable()) {
    const list = fallbackAllies();
    const id = ally.id || `ally-${Date.now()}`;
    const next = { ...ally, id, updatedAt: new Date().toISOString(), createdAt: ally.createdAt || new Date().toISOString() };
    saveFallback(ally.id ? list.map((item) => item.id === ally.id ? next : item) : [next, ...list]);
    return next;
  }

  const supabase = createBrowserSupabase();
  const payload = toAllyPayload(ally);
  const query = ally.id
    ? supabase.from("allies").update(payload).eq("id", ally.id).select().single()
    : supabase.from("allies").insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw error;
  return mapAlly(data);
}

function mapAlly(row: any): Ally {
  return {
    id: row.id,
    name: row.name ?? "",
    category: row.category ?? row.cat ?? "",
    subcategory: row.subcategory ?? row.subcat ?? "",
    allyType: row.ally_type ?? "activity",
    level: String(row.level ?? "1"),
    city: row.city ?? "",
    location: row.location ?? row.loc ?? "",
    phone: row.phone ?? "",
    hours: row.hours ?? "",
    description: row.description ?? row.desc ?? "",
    contactName: row.contact_name ?? "",
    coverImageUrl: row.cover_image_url ?? "",
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    services: Array.isArray(row.services) ? row.services : [],
    taxiPrivate: row.taxi_private ?? { enabled: false },
    includes: Array.isArray(row.includes) ? row.includes : (Array.isArray(row.inc) ? row.inc : []),
    editorialStatus: row.editorial_status ?? (row.is_published ? "published" : "draft"),
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toAllyPayload(ally: Ally) {
  return {
    name: ally.name,
    category: ally.category,
    cat: ally.category,
    subcategory: ally.subcategory,
    subcat: ally.subcategory,
    ally_type: ally.allyType,
    level: ally.level,
    city: ally.city,
    location: ally.location,
    loc: ally.location,
    phone: ally.phone,
    hours: ally.hours,
    description: ally.description,
    contact_name: ally.contactName,
    cover_image_url: ally.coverImageUrl,
    gallery_urls: ally.galleryUrls,
    services: ally.services,
    taxi_private: ally.taxiPrivate,
    includes: ally.includes,
    inc: ally.includes,
    editorial_status: ally.editorialStatus,
    is_published: ally.editorialStatus === "published",
    notes: ally.notes
  };
}
