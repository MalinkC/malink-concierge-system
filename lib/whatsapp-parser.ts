import type { Booking } from "./types";

export function parseWhatsAppMessage(text: string): Partial<Booking> {
  const result: any = {
    client: {},
    items: [{}],
    driver: {},
    commissions: [{}]
  };

  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  const getVal = (regex: RegExp, line: string) => {
    const match = line.match(regex);
    return match ? match[1].trim() : null;
  };

  lines.forEach((line) => {
    // Client Name
    let val = getVal(/^(?:nombre|cliente|client|pasajero|pax)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.client.fullName = val; return; }

    // Phone / Whatsapp
    val = getVal(/^(?:tel|telefono|phone|whatsapp|celular|cel|wa)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.client.phone = val; return; }

    // Email
    val = getVal(/^(?:email|correo|mail)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.client.email = val; return; }

    // Hotel / Pickup
    val = getVal(/^(?:hotel|hotel\/direccion|hotel\/address|stay|hospedaje|direccion|address)\s*[:\-]\s*(.+)$/i, line);
    if (val) { 
      result.client.hotelOrAddress = val; 
      result.items[0].pickupLocation = val; // Default pickup
      return; 
    }

    // Room number
    val = getVal(/^(?:hab|habitacion|room|room number|no hab)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.client.roomNumber = val; return; }

    // Service Name
    val = getVal(/^(?:servicio|service|actividad|tour|traslado|transfer)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].title = val; return; }

    // Category
    val = getVal(/^(?:categoria|category|tipo)\s*[:\-]\s*(.+)$/i, line);
    if (val) {
      const cat = val.toLowerCase();
      if (cat.includes("transfer") || cat.includes("traslado")) result.items[0].category = "transfer";
      else if (cat.includes("tour")) result.items[0].category = "tour";
      else if (cat.includes("experience") || cat.includes("experiencia")) result.items[0].category = "experience";
      else if (cat.includes("house") || cat.includes("in-house") || cat.includes("in house")) result.items[0].category = "in_house";
      else result.items[0].category = "other";
      return;
    }

    // Date
    val = getVal(/^(?:fecha|date|dia)\s*[:\-]\s*(.+)$/i, line);
    if (val) {
      const dateMatch = val.match(/(\d{4})[-/](\d{2})[-/](\d{2})/); // YYYY-MM-DD
      if (dateMatch) {
        result.items[0].serviceDate = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
      } else {
        const dmyMatch = val.match(/(\d{2})[-/](\d{2})[-/](\d{4})/); // DD/MM/YYYY
        if (dmyMatch) {
          result.items[0].serviceDate = `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
        } else {
          result.items[0].serviceDate = val;
        }
      }
      return;
    }

    // Time
    val = getVal(/^(?:hora|time|pickup time|pickup_time)\s*[:\-]\s*(.+)$/i, line);
    if (val) {
      const timeMatch = val.match(/(\d{2}):(\d{2})/);
      if (timeMatch) {
        result.items[0].pickupTime = `${timeMatch[1]}:${timeMatch[2]}`;
      } else {
        result.items[0].pickupTime = val;
      }
      return;
    }

    // Pickup Location
    val = getVal(/^(?:pickup|pickup location|origen|salida)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].pickupLocation = val; return; }

    // Dropoff Location
    val = getVal(/^(?:dropoff|dropoff location|destino|llegada|destino\/dropoff)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].dropoffLocation = val; return; }

    // Pax
    val = getVal(/^(?:pax|pasajeros|personas|people|adultos)\s*[:\-]\s*(\d+)$/i, line);
    if (val) { result.items[0].pax = parseInt(val, 10); return; }

    // Price Client / Sale Price
    val = getVal(/^(?:precio|precio venta|sale price|venta|price|total|client price)\s*[:\-]\s*(\d+)$/i, line);
    if (val) {
      const num = parseFloat(val);
      result.items[0].salePrice = num;
      result.totalSale = num;
      return;
    }

    // Cost Partner
    val = getVal(/^(?:costo|costo aliado|costo proveedor|costo socio|partner cost|cost)\s*[:\-]\s*(\d+)$/i, line);
    if (val) {
      const num = parseFloat(val);
      result.items[0].partnerCost = num;
      result.totalCost = num;
      return;
    }

    // Deposit
    val = getVal(/^(?:deposito|deposit|anticipo|pago parcial)\s*[:\-]\s*(\d+)$/i, line);
    if (val) { result.depositAmount = parseFloat(val); return; }

    // Currency
    val = getVal(/^(?:moneda|currency)\s*[:\-]\s*(.+)$/i, line);
    if (val) {
      const cur = val.toUpperCase();
      if (cur.includes("USD") || cur.includes("DOLARES")) result.currency = "USD";
      else result.currency = "MXN";
      return;
    }

    // Driver details
    val = getVal(/^(?:chofer|conductor|driver)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.driver.name = val; return; }

    val = getVal(/^(?:telefono chofer|driver phone|tel chofer)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.driver.phone = val; return; }

    val = getVal(/^(?:vehiculo|unidad|car|vehicle|van)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.driver.vehicle = val; return; }

    val = getVal(/^(?:placas|plates|licencia)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.driver.plates = val; return; }

    // Partner details
    val = getVal(/^(?:aliado|proveedor|socio|partner|establishment)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].partnerName = val; return; }

    val = getVal(/^(?:comision|commission)\s*[:\-]\s*(\d+)$/i, line);
    if (val) { result.commissions[0].amount = parseFloat(val); return; }

    val = getVal(/^(?:notas publicas|notas cliente|public notes|client notes)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].publicNotes = val; return; }

    val = getVal(/^(?:notas internas|internal notes)\s*[:\-]\s*(.+)$/i, line);
    if (val) { result.items[0].internalNotes = val; return; }
  });

  return result;
}
