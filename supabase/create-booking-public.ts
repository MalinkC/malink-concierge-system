import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function asNumber(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function cleanText(value: unknown, fallback = '') {
  return String(value ?? fallback).trim();
}

function requestedAtCancun(date: unknown, time: unknown) {
  const dateText = cleanText(date);
  const timeText = cleanText(time);
  if (!dateText || !timeText) return null;
  const parsed = new Date(`${dateText}T${timeText}:00-05:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders });

  try {
    const body = await req.json();
    const service = body.service || {};
    const form = body.form || {};
    const quote = body.quote || service.quote || {};
    const pax = asNumber(body.pax, 0);

    if (!service.name || !service.type || !form.fullName || !form.phone || !form.date || !form.pickupTime || !form.pickup || pax < 1) {
      return Response.json({ error: 'Missing required public booking fields' }, { status: 400, headers: corsHeaders });
    }

    const requestedAt = requestedAtCancun(form.date, form.pickupTime);
    if (!requestedAt) {
      return Response.json({ error: 'Invalid service date or pickup time' }, { status: 400, headers: corsHeaders });
    }

    const minimumLeadMs = 2 * 60 * 60 * 1000;
    if (requestedAt.getTime() - Date.now() < minimumLeadMs) {
      return Response.json({
        error: 'Este servicio requiere minimo 2 horas de anticipacion. Contacta WhatsApp para revisar disponibilidad urgente.',
      }, { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) throw new Error('Missing Supabase server environment');

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: voucherCode, error: codeError } = await supabase.rpc('generate_voucher_code');
    if (codeError) throw codeError;

    const { data: client, error: clientError } = await supabase
      .from('clients')
      .insert({
        full_name: cleanText(form.fullName),
        phone: cleanText(form.phone),
        language: cleanText(form.language, 'es'),
        hotel_or_address: cleanText(form.pickup),
        notes: [form.room ? `Habitacion: ${form.room}` : '', form.originZone ? `Zona: ${form.originZone}` : ''].filter(Boolean).join('\n'),
        extra_data: {
          room: cleanText(form.room),
          origin_zone: cleanText(form.originZone),
          pickup_time: cleanText(form.pickupTime),
          source: 'public_web',
        },
      })
      .select('id')
      .single();
    if (clientError) throw clientError;

    const totalSale = asNumber(quote.total, asNumber(service.price_pp || service.price_per_person) * pax);
    const serviceCost = asNumber(service.partner_cost || service.cost || 0);

    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        client_id: client.id,
        voucher_code: voucherCode,
        status: 'draft',
        currency: 'MXN',
        total_sale: totalSale,
        total_cost: serviceCost,
        balance_due: totalSale,
        payment_status: 'pending',
        private_notes: 'Solicitud creada desde web publica. Validar disponibilidad con taxi y aliado antes de enviar Malink Pass.',
        extra_data: {
          source: 'public_web',
          service_id: service.id || null,
          service_slug: service.slug || null,
          service_type: service.type,
          quote_snapshot: quote,
          public_form: form,
          requires_operator_validation: true,
        },
      })
      .select('id,voucher_code,secure_token')
      .single();
    if (bookingError) throw bookingError;

    const quoteLines = Array.isArray(quote.lines) && quote.lines.length
      ? quote.lines
      : [{
          label: service.name,
          note: `${pax} pax`,
          amount: totalSale,
          payTo: service.type === 'activity' ? 'Establecimiento aliado' : 'Malink',
        }];

    const items = quoteLines.map((line: Record<string, unknown>) => ({
      booking_id: booking.id,
      title: cleanText(line.label, service.name),
      category: cleanText(service.type, 'service'),
      service_date: cleanText(form.date),
      pickup_time: cleanText(form.pickupTime),
      pickup_location: cleanText(form.pickup),
      pax,
      public_notes: [cleanText(line.note), line.payTo ? `Paga a: ${cleanText(line.payTo)}` : ''].filter(Boolean).join('\n'),
      partner_name: cleanText(line.payTo),
      sale_price: asNumber(line.amount, 0),
      partner_cost: 0,
      extra_data: {
        source: 'public_web_quote_line',
        raw_line: line,
      },
    }));

    const { error: itemsError } = await supabase.from('booking_items').insert(items);
    if (itemsError) throw itemsError;

    return Response.json({
      folio: booking.voucher_code,
      voucher_code: booking.voucher_code,
      booking_id: booking.id,
      secure_token: booking.secure_token,
      status: 'draft',
      message: 'Solicitud creada. Requiere validacion operativa antes de enviar voucher publico.',
    }, { headers: corsHeaders });
  } catch (error) {
    return Response.json({ error: String(error?.message || error) }, { status: 500, headers: corsHeaders });
  }
});
