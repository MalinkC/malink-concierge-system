# Despliegue Panel Operativo - Malink Concierge

Guía para desplegar el panel Next.js (gestión de bookings, Malink Pass, publicación de servicios).

## 📋 Estado Actual

```
⚠️ Panel en desarrollo
❌ No conectado a Supabase (bookings)
❌ Servicios no se publican en catalog_services
❌ Malink Pass no genera vouchers automáticos
```

---

## 🏗️ Arquitectura Panel

El panel es una aplicación **Next.js 14+** que proporciona:

1. **Dashboard** - Resumen de bookings y estado
2. **Bookings Manager** - Listar, cambiar estado, asignar chofer
3. **Services Manager** - Publicar/editar servicios (→ `catalog_services`)
4. **Allies Manager** - Gestionar aliados
5. **Malink Pass Generator** - Crear vouchers digitales
6. **Reports** - Métricas, ingresos, ocupación

```
Panel (Next.js)
├── pages/
│   ├── index.tsx (dashboard)
│   ├── bookings/
│   │   ├── index.tsx (lista)
│   │   └── [id].tsx (detalle)
│   ├── services/
│   │   ├── index.tsx (lista)
│   │   └── [id].tsx (editor)
│   ├── allies/
│   ├── settings/
│   └── api/
│       ├── bookings/[...route].ts
│       ├── services/[...route].ts
│       └── supabase-proxy.ts
├── components/
│   ├── BookingCard.tsx
│   ├── ServiceForm.tsx
│   ├── MalinkPass.tsx
│   └── ...
├── lib/
│   ├── supabase.ts (cliente)
│   ├── hooks/ (React hooks)
│   └── utils.ts
└── supabase/ (tipos TypeScript)
    └── schema.ts
```

---

## 🔧 Paso 1: Desarrollo Local

### Instala Dependencias

```bash
cd panel  # Si está en subcarpeta
npm install
# o
yarn install
```

### Configura .env.local

```bash
cp .env.local.example .env.local
nano .env.local
```

Completa con:
```
NEXT_PUBLIC_SUPABASE_URL=https://lnjzquqlmigviftywuqg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

### Corre Localmente

```bash
npm run dev
# o
yarn dev
```

Abre: http://localhost:3000

---

## 🔗 Paso 2: Conecta a Supabase

### 2.1 Crea el Cliente Supabase

Archivo: `lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/supabase/schema'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Cliente público (frontend)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Cliente privado (backend solo)
export const supabaseAdmin = createClient<Database>(supabaseUrl, serviceRoleKey)
```

### 2.2 Lee Bookings

Archivo: `pages/api/bookings/index.ts`

```typescript
import { supabaseAdmin } from '@/lib/supabase'
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select(`
          *,
          booking_items(*),
          clients(*)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      res.status(200).json(data)
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  }
}
```

### 2.3 Renderiza en Dashboard

Archivo: `pages/index.tsx`

```typescript
import { useEffect, useState } from 'react'
import type { Database } from '@/supabase/schema'

type Booking = Database['public']['Tables']['bookings']['Row']

export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadBookings() {
      const res = await fetch('/api/bookings')
      if (res.ok) {
        const data = await res.json()
        setBookings(data)
      }
      setLoading(false)
    }
    loadBookings()
  }, [])

  if (loading) return <div>Cargando...</div>

  return (
    <div className="dashboard">
      <h1>Panel de Control</h1>
      <div className="booking-list">
        {bookings.map(booking => (
          <div key={booking.id} className="booking-card">
            <h3>{booking.folio}</h3>
            <p>Estado: {booking.status}</p>
            <p>Personas: {booking.pax}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## 📝 Paso 3: Gestor de Servicios

### Crear servicio en `catalog_services`

Archivo: `pages/api/services/create.ts`

```typescript
import { supabaseAdmin } from '@/lib/supabase'
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const {
        slug,
        type,
        name,
        description,
        city,
        price_pp,
        min_pax,
        max_pax,
        cover_image_url,
        gallery_urls,
        includes,
        not_includes,
        is_published
      } = req.body

      const { data, error } = await supabaseAdmin
        .from('catalog_services')
        .insert([
          {
            slug,
            type,
            name,
            description,
            city,
            price_pp,
            min_pax,
            max_pax,
            cover_image_url,
            gallery_urls,
            includes,
            not_includes,
            is_published: is_published || false
          }
        ])
        .select()

      if (error) throw error
      res.status(201).json(data[0])
    } catch (error) {
      res.status(500).json({ error: error.message })
    }
  }
}
```

### Formulario de Servicios

Archivo: `components/ServiceForm.tsx`

```typescript
import { useState } from 'react'

export default function ServiceForm() {
  const [form, setForm] = useState({
    slug: '',
    type: 'tour',
    name: '',
    description: '',
    city: '',
    price_pp: 0,
    min_pax: 1,
    max_pax: 10,
    cover_image_url: '',
    gallery_urls: [],
    includes: [],
    not_includes: [],
    is_published: false
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/services/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      alert('✅ Servicio publicado')
      setForm({ ...form, slug: '', name: '' })
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Slug (ej: cenote-tacos)"
        value={form.slug}
        onChange={e => setForm({ ...form, slug: e.target.value })}
        required
      />
      <input
        type="text"
        placeholder="Nombre"
        value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })}
        required
      />
      <textarea
        placeholder="Descripción"
        value={form.description}
        onChange={e => setForm({ ...form, description: e.target.value })}
      ></textarea>
      <input
        type="number"
        placeholder="Precio por persona"
        value={form.price_pp}
        onChange={e => setForm({ ...form, price_pp: parseFloat(e.target.value) })}
      />
      <label>
        <input
          type="checkbox"
          checked={form.is_published}
          onChange={e => setForm({ ...form, is_published: e.target.checked })}
        />
        Publicar ahora
      </label>
      <button type="submit">Guardar Servicio</button>
    </form>
  )
}
```

---

## 🎫 Paso 4: Generador de Malink Pass

Archivo: `components/MalinkPass.tsx`

```typescript
import type { Database } from '@/supabase/schema'

type Booking = Database['public']['Tables']['bookings']['Row']

interface MalinkPassProps {
  booking: Booking & {
    booking_items?: any[]
    clients?: any
  }
}

export default function MalinkPass({ booking }: MalinkPassProps) {
  const generateVoucher = () => {
    const voucher = {
      folio: booking.folio,
      status: booking.status,
      service_name: booking.service_name,
      date: booking.service_date,
      pax: booking.pax,
      client: booking.client_snapshot,
      quote: booking.quote_snapshot,
      items: booking.booking_items
    }

    // Generar URL o PDF
    const voucherUrl = `/pass/${booking.folio}`
    window.open(voucherUrl, '_blank')
  }

  return (
    <div className="malink-pass-generator">
      <h3>Malink Pass</h3>
      <p>Folio: {booking.folio}</p>
      <p>Estado: {booking.status}</p>
      <button onClick={generateVoucher}>
        Generar Voucher Digital
      </button>
    </div>
  )
}
```

---

## 🚀 Paso 5: Despliegue en Producción

### Opción A: Vercel (Recomendado)

1. Conecta tu GitHub repo a Vercel:
   ```bash
   npm i -g vercel
   vercel link  # Vincula el proyecto
   ```

2. Configura variables de entorno en Vercel Dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

3. Deploy automático:
   ```bash
   git push origin main  # Dispara despliegue automático en Vercel
   ```

### Opción B: Hostinger Node.js (Si tiene soporte)

1. Build del panel:
   ```bash
   npm run build
   ```

2. Sube por FTP:
   ```bash
   # Sube carpeta .next, public/, package.json a Hostinger
   # Instala en servidor: npm install --production
   ```

3. Corre con PM2:
   ```bash
   npm install -g pm2
   pm2 start npm --name "malink-panel" -- start
   pm2 save
   ```

### Opción C: Docker (Flexible)

Crea `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install --production

COPY .next .next
COPY public public
COPY next.config.js .

ENV NODE_ENV production
EXPOSE 3000

CMD ["npm", "start"]
```

Deploy:
```bash
docker build -t malink-panel .
docker run -p 3000:3000 -e SUPABASE_SERVICE_ROLE_KEY=... malink-panel
```

---

## ✅ Checklist Pre-Producción

- [ ] Panel conecta a Supabase sin errores
- [ ] Dashboard carga bookings correctamente
- [ ] Formulario de servicios crea registros en `catalog_services`
- [ ] Servicios aparecen en web pública después de publicar
- [ ] Malink Pass se genera sin errores
- [ ] RLS policies permiten lectura/escritura correcta
- [ ] `.env.local` NO se subió a GitHub
- [ ] Build Next.js sin errores: `npm run build`

---

## 🐛 Errores Comunes

### "supabaseAdmin is undefined"
- Verifica que `.env.local` tenga `SUPABASE_SERVICE_ROLE_KEY`

### "Bookings tabla vacía"
- La web pública aún no creó bookings. Crea uno manualmente en Supabase UI

### "Servicios no aparecen en web"
- Verifica `is_published=true` en `catalog_services`
- Limpia caché navegador: Ctrl+Shift+Del

### "RLS Permission denied"
- Revisa policies. Si usas anon key en panel, necesitas autenticación primero.

---

## 📚 Recursos

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase + Next.js](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Vercel Deployment](https://vercel.com/docs/deployments/overview)

---

**Documentación:** v1.0  
**Última actualización:** 2026-07-11  
**Estado:** En desarrollo - No listo para producción
