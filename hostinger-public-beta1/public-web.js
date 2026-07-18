(function(){
  const config = window.MALINK_CONFIG || {};
  const exchangeRate = Number(config.exchangeRate || 16.5);
  const money = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const qs = new URLSearchParams(location.search);
  const coverageZones = ['Isla Mujeres','Cancun','Playa del Carmen','Puerto Morelos','Puerto Aventuras','Cozumel','Akumal','Tulum','Bacalar','Mahahual','Chetumal'];
  const segmentCatalog = {
    tour:['Cenotes','Ruinas','Aventura','Mar','Naturaleza','Gastronomia','Pueblos magicos','Islas','Familia','Premium'],
    activity:['Cenotes','Beach clubs','Restaurantes','Marinas','Wellness','Aventura','Nightlife','Cultura','Familia','Premium'],
    transfer:['Aeropuerto','Hotel a hotel','Taxi privado','Viaje redondo','Disposicion por hora','Parques','Cenotes','Eventos','Ferry / marina','Larga distancia'],
    inhouse:['Chef privado','Wellness','Masajes','Beauty','Yoga','Mixologia','Decoracion','Asistencia villa','Compras previas','Experiencias privadas']
  };

  const fallbackServices = [
    {
      id:'svc-cenote-tacos', type:'tour', name:'Cenote + Tacos Locales', slug:'cenote-tacos-locales',
      tagline:'Medio dia privado entre agua cristalina y cocina de barrio.',
      description:'Una ruta privada y ligera para viajeros que quieren cenote, comida local y regreso comodo al hotel sin perder todo el dia.',
      city:'Playa del Carmen', duration:'4 horas', min_pax:2, max_pax:8, price_pp:1200,
      segment:'Naturaleza', subcat:'Cenotes', cover_image_url:'assets/tour-cenote-tacos.webp',
      gallery_urls:['assets/cenote-cave.jpg','assets/tour-cenote-playa.webp','assets/playa-coast-web.jpg'],
      is_published:true, is_featured:true,
      includes:['Traslado privado ida y vuelta','Chofer anfitrion','Entrada al cenote','Comida local con agua'],
      not_includes:['Guia bilingue certificado','Propinas','Bebidas extra'],
      itinerary:[
        {time:'09:00', name:'Pickup en hotel', desc:'Tu chofer te espera en lobby o punto acordado.'},
        {time:'09:45', name:'Cenote Los Arcos', desc:'Tiempo libre para nadar y tomar fotos.', price:'Incluido'},
        {time:'11:30', name:'Fonda local', desc:'Tacos autenticos y agua fresca.', price:'Incluido'},
        {time:'13:30', name:'Regreso al hotel', desc:'Vuelta privada y sin paradas forzadas.'}
      ],
      policies:['Cancelacion gratuita hasta 24 horas antes.','Maximo 15 minutos de espera en pickup.','Lleva traje de bano, toalla y efectivo para propinas opcionales.']
    },
    {
      id:'svc-chichen', type:'tour', name:'Chichen Itza Privado', slug:'chichen-itza-privado',
      tagline:'Ruinas, Valladolid y cenote en una jornada privada.',
      description:'Una ruta completa para conocer Chichen Itza con movilidad privada, tiempos claros y paradas curadas.',
      city:'Riviera Maya', duration:'10 horas', min_pax:2, max_pax:10, price_pp:2450,
      segment:'Cultura', subcat:'Ruinas', cover_image_url:'assets/tour-chichen-itza.jpg',
      gallery_urls:['assets/chichen-observatory-web.jpg','assets/valladolid-yucatan.jpg','assets/cenote-cave.jpg'],
      is_published:true, is_featured:true,
      includes:['Traslado privado','Agua en vehiculo','Parada en Valladolid','Coordinacion por WhatsApp'],
      not_includes:['Entradas oficiales','Guia dentro de zona arqueologica','Comida'],
      itinerary:[
        {time:'07:00', name:'Salida temprano', desc:'Pickup privado para evitar horas de mayor calor.'},
        {time:'10:00', name:'Chichen Itza', desc:'Visita a la zona arqueologica.'},
        {time:'13:00', name:'Cenote', desc:'Parada opcional para nadar.'},
        {time:'15:00', name:'Valladolid', desc:'Tiempo corto para caminar y comer.'}
      ],
      policies:['El horario puede ajustarse por hotel y temporada.','Entradas y guia se pagan directo si se solicitan.']
    },
    {
      id:'svc-cancun-transfer', type:'transfer', name:'Cancun Airport Transfer', slug:'cancun-airport-transfer',
      tagline:'Traslado privado entre aeropuerto y Riviera Maya.',
      description:'Recepcion coordinada por WhatsApp, vehiculo privado y tarifa visible antes de confirmar.',
      city:'Cancun / Playa del Carmen', duration:'55-75 min', min_pax:1, max_pax:16, price_pp:850,
      segment:'Movilidad', subcat:'Aeropuerto', cover_image_url:'assets/transfer-cancun-private.jpg',
      gallery_urls:['assets/transfer-cancun-4pax.jpg','assets/taxi-lagoon.jpg','assets/resort-coast-web.jpg'],
      is_published:true, is_featured:true,
      includes:['Vehiculo privado','Seguimiento por WhatsApp','Espera coordinada','Seguro de pasajero'],
      not_includes:['Paradas no programadas','Propinas','Peajes especiales'],
      itinerary:[
        {name:'Confirmacion de vuelo', desc:'Validamos terminal y hora de llegada.'},
        {name:'Encuentro con chofer', desc:'Te indicamos punto exacto por WhatsApp.'},
        {name:'Traslado directo', desc:'Ruta privada hacia hotel o villa.'}
      ],
      vehicle_tiers:[
        {label:'1-4 pax', min:1, max:4, price:1200, vehicle:'Sedan / SUV'},
        {label:'5-8 pax', min:5, max:8, price:2400, vehicle:'Van privada'},
        {label:'9+ pax', min:9, max:16, price:3500, vehicle:'Van amplia'}
      ],
      policies:['Tarifa sujeta a zona exacta y horario.','Cambios de vuelo deben avisarse por WhatsApp.']
    },
    {
      id:'svc-catamaran', type:'activity', name:'Catamaran + Transfer', slug:'catamaran-transfer',
      tagline:'Dia de mar con traslado privado y actividad coordinada.',
      description:'Ideal para grupos que quieren una actividad visual, facil de entender y con asistencia local.',
      city:'Cancun', duration:'7 horas', min_pax:2, max_pax:12, price_pp:1850,
      segment:'Mar', subcat:'Catamaran', cover_image_url:'assets/experience-catamaran-transfer.jpg',
      gallery_urls:['assets/catamarans-cancun.jpg','assets/beach-boat-web.jpg','assets/snorkel-riviera.jpg'],
      is_published:true, is_featured:false,
      includes:['Traslado privado','Actividad catamaran','Coordinacion de horarios'],
      not_includes:['Impuesto de muelle','Fotos profesionales','Propinas'],
      itinerary:[{time:'08:30',name:'Pickup',desc:'Salida privada hacia marina.'},{time:'10:00',name:'Check-in marina',desc:'Registro con el operador.'},{time:'11:00',name:'Navegacion',desc:'Actividad en catamaran con paradas definidas.'}],
      policies:['Sujeto a clima y disponibilidad del operador.','El impuesto de muelle se paga directo.']
    },
    {
      id:'svc-chef', type:'inhouse', name:'Chef privado en villa', slug:'chef-privado-villa',
      tagline:'Cena privada sin salir de tu alojamiento.',
      description:'Coordinamos chef local para villas, airbnbs y grupos familiares con menu personalizado.',
      city:'Tulum', duration:'3 horas', min_pax:4, max_pax:16, price_pp:1500,
      segment:'In-House', subcat:'Chef', cover_image_url:'assets/resort-coast-web.jpg',
      gallery_urls:['assets/playa-sunset-web.jpg','assets/lagoon-aerial-web.jpg','assets/holbox-ia.png'],
      is_published:true, is_featured:false,
      includes:['Chef en sitio','Menu coordinado','Lista previa de alergias'],
      not_includes:['Bebidas premium','Propinas','Renta de mobiliario'],
      itinerary:[{name:'Brief de menu',desc:'Definimos estilo de cena y restricciones.'},{name:'Llegada del chef',desc:'Preparacion en villa.'},{name:'Servicio privado',desc:'Cena y cierre coordinado.'}],
      policies:['Requiere cocina funcional.','Reserva sugerida con 48 horas de anticipacion.']
    }
  ];

  const fallbackAllies = [
    {
      id:'a1',
      name:'Cenote Los Arcos',
      cat:'Naturaleza',
      subcat:'Cenotes',
      city:'Playa del Carmen',
      loc:'Ruta de cenotes, 25 min desde centro',
      phone:'',
      hours:'09:00-17:00',
      desc:'Cenote tranquilo para grupos pequenos, ideal para una visita fresca de medio dia con fotos, nado y tiempo libre.',
      emoji:'CA',
      level:2,
      national:true,
      international:true,
      langs:'ES/EN',
      cover_image_url:'assets/cenote-cave.jpg',
      gallery_urls:['assets/cenote-cave.jpg','assets/tour-cenote-playa.webp','assets/lagoon-shore-web.jpg'],
      taxi_private:{ enabled:true, label:'Taxi privado con anfitrion local', price_group:1400, capacity:4, note:'Incluye pickup, espera coordinada y regreso al hotel en Playa del Carmen.' },
      services:[
        {id:'cenote-entry', name:'Entrada al cenote', price:350, pricing:'per_person', duration:'2 horas', desc:'Acceso al cenote y tiempo libre para nadar.'},
        {id:'cenote-entry-lunch', name:'Cenote + comida local', price:620, pricing:'per_person', duration:'3 horas', desc:'Entrada al cenote y comida sencilla en fonda cercana.'},
        {id:'cenote-extra-wait', name:'Hora extra de estancia', price:400, pricing:'per_group', duration:'1 hora extra', desc:'Tiempo adicional coordinado para disfrutar el lugar con calma.'}
      ],
      inc:[{t:'Acceso al cenote segun servicio elegido',y:true},{t:'Coordinacion por WhatsApp',y:true},{t:'Toalla',y:false},{t:'Propinas',y:false}],
      is_published:true
    },
    {
      id:'a2',
      name:'Fonda Dona Lupe',
      cat:'Gastronomia',
      subcat:'Comida local',
      city:'Playa del Carmen',
      loc:'Centro, zona local',
      phone:'',
      hours:'11:00-18:00',
      desc:'Comida mexicana sencilla, local y facil de integrar a tours cortos o paradas de sabor despues de una actividad.',
      emoji:'FL',
      level:2,
      national:true,
      international:false,
      langs:'ES',
      cover_image_url:'assets/valladolid-yucatan.jpg',
      gallery_urls:['assets/valladolid-yucatan.jpg','assets/playa-fundadores-web.jpg','assets/playa-coast-web.jpg'],
      taxi_private:{ enabled:true, label:'Taxi privado con anfitrion local', price_group:900, capacity:4, note:'Recomendado si se combina con cenote, mercado o recorrido urbano.' },
      services:[
        {id:'local-lunch', name:'Comida local + agua fresca', price:280, pricing:'per_person', duration:'1 hora', desc:'Menu local coordinado para viajeros.'},
        {id:'taco-tasting', name:'Degustacion de tacos', price:420, pricing:'per_person', duration:'75 min', desc:'Seleccion de tacos y aguas frescas.'},
        {id:'group-table', name:'Mesa familiar privada', price:1800, pricing:'per_group', duration:'90 min', desc:'Mesa reservada y menu compartido para grupo.'}
      ],
      inc:[{t:'Mesa coordinada',y:true},{t:'Agua fresca segun menu',y:true},{t:'Bebidas extra',y:false},{t:'Propinas',y:false}],
      is_published:true
    },
    {
      id:'a3',
      name:'Marina Cancun Norte',
      cat:'Mar',
      subcat:'Catamaran',
      city:'Cancun',
      loc:'Zona hotelera, Cancun',
      phone:'',
      hours:'08:00-17:00',
      desc:'Punto de salida para experiencias marinas, catamaran, snorkel y planes de dia completo con traslado opcional.',
      emoji:'MC',
      level:3,
      national:true,
      international:true,
      langs:'ES/EN',
      cover_image_url:'assets/catamarans-cancun.jpg',
      gallery_urls:['assets/catamarans-cancun.jpg','assets/beach-boat-web.jpg','assets/snorkel-riviera.jpg'],
      taxi_private:{ enabled:true, label:'Taxi privado con anfitrion local', price_group:2800, capacity:5, note:'Traslado privado Riviera Maya - Cancun ida y vuelta.' },
      services:[
        {id:'catamaran-day', name:'Catamaran compartido', price:1650, pricing:'per_person', duration:'6 horas', desc:'Actividad marina con operador aliado.'},
        {id:'snorkel-add', name:'Snorkel express', price:950, pricing:'per_person', duration:'2 horas', desc:'Salida corta para snorkel segun clima.'},
        {id:'private-boat', name:'Lancha privada', price:7900, pricing:'per_group', duration:'4 horas', desc:'Renta privada para grupo pequeno.'}
      ],
      inc:[{t:'Recepcion en marina',y:true},{t:'Coordinacion de horario',y:true},{t:'Impuesto de muelle',y:false},{t:'Fotos profesionales',y:false}],
      is_published:true
    },
    {
      id:'a4',
      name:'Flywheel Tulum Taxi Operations',
      cat:'Movilidad',
      subcat:'Taxis',
      city:'Tulum',
      loc:'Disponible por ahora en Tulum',
      phone:'',
      hours:'Bajo solicitud',
      desc:'Aliado operativo para la gestion de taxis en Tulum. Malink coordina la experiencia concierge y Flywheel apoya la operacion local de movilidad.',
      emoji:'FW',
      level:2,
      national:true,
      international:true,
      langs:'ES/EN',
      cover_image_url:'assets/flywheel-tulum-taxi.jpg',
      gallery_urls:['assets/flywheel-tulum-taxi.jpg','assets/riviera-night-palms-van.jpg','assets/playa-local-sign-real.jpg','assets/cancun-lookout-real.jpg'],
      taxi_private:{ enabled:true, label:'Taxi operativo Flywheel en Tulum', price_group:1200, capacity:4, note:'Tarifa preliminar. La cotizacion final depende de zona, horario y viaje sencillo o redondo.' },
      services:[
        {id:'tulum-taxi-1-4', name:'Taxi Tulum 1-4 pax', price:1200, pricing:'per_group', duration:'Por ruta', desc:'Taxi privado para rutas locales en Tulum.'},
        {id:'tulum-roundtrip', name:'Viaje redondo Tulum', price:2100, pricing:'per_group', duration:'Ruta coordinada', desc:'Ida y regreso con horario coordinado.'},
        {id:'tulum-hourly', name:'Disposicion por hora', price:650, pricing:'per_group', duration:'1 hora', desc:'Servicio operativo por hora sujeto a disponibilidad.'}
      ],
      inc:[{t:'Coordinacion por WhatsApp',y:true},{t:'Seguimiento Malink Concierge',y:true},{t:'Disponible inicialmente en Tulum',y:true},{t:'Peajes, espera extra o paradas no acordadas',y:false}],
      is_published:true
    }
  ];

  let services = fallbackServices;
  let allies = fallbackAllies;
  let currentCurrency = 'MXN';
  let currentPax = 4;

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const fmtMXN = (n) => `$${money.format(n)} MXN`;
  const fmtPrice = (n) => currentCurrency === 'USD' ? `$${usd.format(n / exchangeRate)} USD` : fmtMXN(n);
  const typeLabel = (type) => ({tour:'Tour',activity:'Actividad',transfer:'Traslado',inhouse:'In-House'}[type] || 'Servicio');
  const safeArray = (value) => Array.isArray(value) ? value : [];
  const isPublished = (item) => item.is_published !== false && item.isPublished !== false;
  const isPublicPublished = (item) => item.is_published === true || item.isPublished === true || (item.editorial_status || item.editorialStatus) === 'published';
  function generateBrowserToken(){
    const bytes = new Uint8Array(18);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  function publicPassUrl(folio, token){
    if (!folio) return '';
    const base = 'https://taxicaribetour.com/pass.html';
    const query = new URLSearchParams({ folio });
    if (token) query.set('token', token);
    return `${base}?${query.toString()}`;
  }
  const isFeatured = (item) => item.is_featured === true || item.isFeatured === true;

  function serviceMin(service){ return Number(service.min_pax || service.minPax || 1); }
  function serviceMax(service){ return Number(service.max_pax || service.maxPax || serviceMin(service)); }
  function servicePrice(service){ return Number(service.price_pp || service.pricePp || service.price_public || service.pricePublic || service.price_per_person || service.pricePerPerson || service.price || 0); }
  function serviceSegment(service){ return service.segment || service.subcat || typeLabel(service.type); }
  function serviceGallery(service){ return safeArray(service.gallery_urls || service.galleryUrls); }
  function serviceCover(service){
    return service.cover_image_url || service.coverUrl || serviceGallery(service)[0] || 'assets/playa-coast-web.jpg';
  }
  function serviceIncludes(service){ return safeArray(service.includes); }
  function serviceNotIncludes(service){ return safeArray(service.not_includes || service.notIncludes); }
  function servicePolicies(service){ return safeArray(service.policies); }
  function serviceItinerary(service){ return safeArray(service.itinerary); }
  function itineraryNote(item){ return item.note || item.desc || item.description || ''; }
  function allyDescription(ally){ return ally.description || ally.desc || ''; }
  function serviceVehicleTiers(service){ return safeArray(service.vehicle_tiers || service.vehicleTiers || service.capacity_prices || service.capacityPrices); }
  function serviceTaxiQuote(service){
    const taxi = service.taxi_private || service.taxiPrivate || service.taxi_quote || service.taxiQuote || {};
    if (typeof taxi === 'number') return { enabled:true, price:taxi, label:'Taxi privado ida y vuelta', note:'Cotizacion estimada por zona.' };
    const price = Number(taxi.price_group || taxi.price || taxi.roundtrip_price || taxi.roundtripPrice || 0);
    if (price > 0) return { enabled:true, price, label:taxi.label || 'Taxi privado ida y vuelta', note:taxi.note || 'Cotizacion estimada por zona.' };
    const city = String(service.city || '').toLowerCase();
    const fallback = city.includes('cancun') ? 2800 : city.includes('tulum') ? 2400 : 1400;
    return { enabled:service.type === 'activity' || service.type === 'inhouse', price:fallback, label:'Taxi privado ida y vuelta', note:'Estimado inicial. La tarifa final se confirma por zona exacta.' };
  }
  function transferTierForPax(service, pax){
    const tiers = serviceVehicleTiers(service);
    if (!tiers.length) return { label:`${pax} pax`, min:serviceMin(service), max:serviceMax(service), price:servicePrice(service), vehicle:'Vehiculo privado' };
    return tiers.find(t => pax >= Number(t.min || 1) && pax <= Number(t.max || 99)) || tiers[tiers.length - 1];
  }
  function servicePricingMode(service){
    if (service.type === 'transfer') return 'vehicle';
    if (service.type === 'activity' || service.type === 'inhouse') return service.pricing || service.price_type || 'activity_plus_taxi';
    return service.pricing || service.price_type || 'per_person';
  }
  function serviceQuote(service, pax, includeTaxi = true){
    const mode = servicePricingMode(service);
    const base = servicePrice(service);
    if (mode === 'vehicle') {
      const tier = transferTierForPax(service, pax);
      return {
        mode,
        serviceTotal:Number(tier.price || base),
        taxiTotal:0,
        total:Number(tier.price || base),
        tier,
        lines:[{label:tier.vehicle || 'Vehiculo privado', note:tier.label || 'Capacidad seleccionada', amount:Number(tier.price || base), payTo:'Malink / taxista'}]
      };
    }
    if (mode === 'activity_plus_taxi') {
      const taxi = serviceTaxiQuote(service);
      const serviceTotal = base * pax;
      const taxiTotal = includeTaxi && taxi.enabled ? taxi.price : 0;
      return {
        mode,
        serviceTotal,
        taxiTotal,
        total:serviceTotal + taxiTotal,
        taxi,
        lines:[
          {label:'Actividad / acceso aliado', note:`${pax} x ${fmtMXN(base)} por persona`, amount:serviceTotal, payTo:'Establecimiento aliado'},
          ...(taxiTotal ? [{label:taxi.label, note:taxi.note, amount:taxiTotal, payTo:'Malink / taxista'}] : [])
        ]
      };
    }
    const serviceTotal = base * pax;
    return {
      mode,
      serviceTotal,
      taxiTotal:0,
      total:serviceTotal,
      lines:[{label:'Tour por persona', note:`${pax} x ${fmtMXN(base)} por persona`, amount:serviceTotal, payTo:'Operador / Malink'}]
    };
  }

  function escapeHtml(value){
    return String(value ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }

  function whatsappHref(message){
    return `https://wa.me/${config.whatsapp || '529841536885'}?text=${encodeURIComponent(message)}`;
  }

  function serviceCard(service){
    const rating = service.type === 'transfer' ? '4.8' : service.type === 'inhouse' ? 'Nuevo' : '4.9';
    const highlights = [service.city, service.duration, `${serviceMin(service)}-${serviceMax(service)} pax`].filter(Boolean);
    return `<article class="service-card travel-service-card">
      <a class="service-photo" href="tour.html?slug=${encodeURIComponent(service.slug)}" aria-label="${escapeHtml(service.name)}">
        <img src="${escapeHtml(serviceCover(service))}" alt="${escapeHtml(service.name)}" loading="lazy">
        <span class="photo-badge">${typeLabel(service.type)}</span>
        <span class="rating-badge">${rating === 'Nuevo' ? 'Nuevo' : `★ ${rating}`}</span>
      </a>
      <div class="card-body">
        <div class="card-top"><span class="pill">${escapeHtml(serviceSegment(service))}</span><span class="price-pill">Desde ${fmtMXN(servicePrice(service))}</span></div>
        <h3><a href="tour.html?slug=${encodeURIComponent(service.slug)}">${escapeHtml(service.name)}</a></h3>
        <p class="tagline">${escapeHtml(service.tagline)}</p>
        <div class="meta-row">${highlights.map(item => `<span>${escapeHtml(item)}</span>`).join('')}</div>
        <div class="travel-card-foot">
          <small>Confirmacion por WhatsApp</small>
          <a href="tour.html?slug=${encodeURIComponent(service.slug)}">Ver detalle</a>
        </div>
      </div>
    </article>`;
  }

  function fillCities(){
    const cities = [...new Set(services.filter(isPublished).map(s => s.city).filter(Boolean))].sort();
    $$('[data-city-select]').forEach(select => {
      const first = select.querySelector('option')?.outerHTML || '<option value="">Todas</option>';
      select.innerHTML = first + cities.map(city => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join('');
    });
  }

  function renderHome(){
    fillCities();
    const featured = services.filter(s => isPublished(s) && isFeatured(s)).slice(0,3);
    $('#featured-grid').innerHTML = featured.map(serviceCard).join('');
    let homeType = '';
    function renderHomeCatalog(){
      const list = services.filter(isPublished).filter(s => !homeType || s.type === homeType);
      $('#home-catalog-grid').innerHTML = list.map(serviceCard).join('');
    }
    $('#home-service-tabs')?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-home-type]');
      if (!button) return;
      homeType = button.dataset.homeType;
      $$('[data-home-type]').forEach(btn => btn.classList.toggle('is-active', btn === button));
      renderHomeCatalog();
    });
    renderHomeCatalog();
    $('#home-search')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const params = new URLSearchParams();
      ['q','type','city'].forEach(key => { if (data.get(key)) params.set(key, data.get(key)); });
      location.href = `catalogo.html?${params.toString()}`;
    });
    $('#concierge-intake-form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const name = data.get('name') || '';
      const phone = data.get('phone') || '';
      const stay = data.get('stay') || '';
      const people = data.get('people') || '';
      const style = data.get('style') || '';
      const message = `Hola Malink Concierge, quiero ayuda para planear mi viaje.%0A%0ANombre: ${name}%0AWhatsApp: ${phone}%0AHotel o zona: ${stay || 'Por confirmar'}%0APersonas: ${people}%0AInteres: ${style}%0A%0AMe pueden recomendar tours, actividades o traslados?`;
      location.href = whatsappHref(decodeURIComponent(message));
    });
  }

  function renderCatalog(){
    fillCities();
    let state = {type: qs.get('type') || '', city: qs.get('city') || '', q: qs.get('q') || '', segment:''};
    $('#catalog-query').value = state.q;
    $('#catalog-city').value = state.city;
    $$('[data-filter-type]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.filterType === state.type));
    function renderSegments(){
      const baseSegments = state.type ? segmentCatalog[state.type] || [] : Object.values(segmentCatalog).flat();
      const serviceSegments = services.filter(isPublished)
        .filter(s => !state.type || s.type === state.type)
        .map(serviceSegment)
        .filter(Boolean);
      const segments = ['Todos', ...new Set([...baseSegments, ...serviceSegments])];
      $('#segment-filter').innerHTML = segments.map((seg,i) => `<button class="${i===0 && !state.segment ? 'is-active' : state.segment === seg ? 'is-active' : ''}" data-segment="${i===0?'':escapeHtml(seg)}">${escapeHtml(seg)}</button>`).join('');
      const segmentSelect = $('#segment-select');
      if (segmentSelect) {
        segmentSelect.innerHTML = segments.map((seg,i) => `<option value="${i===0?'':escapeHtml(seg)}">${escapeHtml(seg)}</option>`).join('');
        segmentSelect.value = state.segment;
      }
    }

    function apply(){
      const q = state.q.toLowerCase().trim();
      const filtered = services.filter(isPublished)
        .filter(s => !state.type || s.type === state.type)
        .filter(s => !state.city || s.city === state.city)
        .filter(s => !state.segment || serviceSegment(s) === state.segment)
        .filter(s => !q || [s.name,s.tagline,s.description,serviceSegment(s),s.subcat,s.city].join(' ').toLowerCase().includes(q));
      $('#result-count').textContent = filtered.length;
      $('#catalog-grid').innerHTML = filtered.map(serviceCard).join('') || '<p class="muted">No encontramos servicios con esos filtros.</p>';
    }
    $('#type-filter').addEventListener('click', e => {
      const btn = e.target.closest('[data-filter-type]');
      if (!btn) return;
      state.type = btn.dataset.filterType;
      state.segment = '';
      $$('[data-filter-type]').forEach(b => b.classList.toggle('is-active', b === btn));
      renderSegments();
      apply();
    });
    $('#segment-filter').addEventListener('click', e => {
      const btn = e.target.closest('[data-segment]');
      if (!btn) return;
      state.segment = btn.dataset.segment;
      $$('#segment-filter button').forEach(b => b.classList.toggle('is-active', b === btn));
      apply();
    });
    $('#catalog-city').addEventListener('change', e => { state.city = e.target.value; apply(); });
    $('#catalog-query').addEventListener('input', e => { state.q = e.target.value; apply(); });
    $('#segment-select')?.addEventListener('change', e => {
      state.segment = e.target.value;
      $$('#segment-filter button').forEach(b => b.classList.toggle('is-active', b.dataset.segment === state.segment));
      apply();
    });
    renderSegments();
    apply();
  }

  function bookingFolio(){
    const date = new Date().toISOString().slice(2,10).replaceAll('-','');
    return `MLK-${date}-${String(Date.now()).slice(-5)}`;
  }

  function bookingItemCategory(service, line){
    const label = `${line.label || ''} ${line.payTo || ''}`.toLowerCase();
    if (label.includes('taxi') || label.includes('vehiculo') || label.includes('traslado')) return 'transfer';
    if (service.type === 'activity') return 'experience';
    if (service.type === 'inhouse' || service.type === 'in_house') return 'in_house';
    if (service.type === 'tour') return 'tour';
    if (service.type === 'transfer') return 'transfer';
    return 'other';
  }

  function buildBookingItems(service, form, pax, quote){
    const lines = Array.isArray(quote?.lines) && quote.lines.length
      ? quote.lines
      : [{ label:service.name, note:`${pax} pax`, amount:quote?.total || servicePrice(service) * pax, payTo:'Malink' }];
    return lines.map((line, index) => ({
      title:line.label || service.name,
      category:bookingItemCategory(service, line),
      service_date:form.date,
      pickup_time:form.pickupTime || form.pickup_time || '',
      pickup_location:form.pickup,
      dropoff_location:service.city || '',
      pax,
      public_notes:[line.note || '', line.payTo ? `Paga a: ${line.payTo}` : '', form.notes || ''].filter(Boolean).join('\n'),
      internal_notes:`Solicitud web publica. Linea ${index + 1} del desglose.`,
      partner_name:line.payTo || '',
      partner_phone:'',
      partner_cost:0,
      sale_price:Number(line.amount || 0),
      extra_data:{
        source:'public_web',
        service_id:service.id || null,
        service_slug:service.slug || null,
        quote_line:line
      }
    }));
  }

  async function createPublicBooking(service, form, pax){
    const folio = bookingFolio();
    const quote = service.quote || {};
    const pickupTime = form.pickupTime || form.pickup_time || '';
    const fallbackToken = generateBrowserToken();
    const bookingItems = buildBookingItems(service, form, pax, quote);
    if (config.createBookingFunctionUrl) {
      const res = await fetch(config.createBookingFunctionUrl, {
        method:'POST',
        headers:{
          'apikey':config.supabaseAnonKey || '',
          'Authorization':`Bearer ${config.supabaseAnonKey || ''}`,
          'Content-Type':'application/json'
        },
        body:JSON.stringify({
          channel:'web',
          folio,
          status:'draft',
          source:'public_web',
          pickup_time:pickupTime,
          service_date:form.date,
          pickup_location:form.pickup,
          client:{
            full_name:form.fullName,
            phone:form.phone,
            language:form.language,
            hotel_or_address:form.pickup,
            room:form.room || '',
            origin_zone:form.originZone || '',
            notes:form.notes || ''
          },
          service:{
            id:service.id,
            slug:service.slug,
            name:service.name,
            type:service.type,
            city:service.city,
            price_pp:servicePrice(service),
            quote
          },
          catalog_service_id:service.id,
          service_slug:service.slug,
          pax,
          total_sale:Number(quote.total || 0),
          quote,
          booking_items:bookingItems,
          form
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'booking function failed');
      return {
        folio:data.folio || data.voucher_code || folio || 'MLK-PENDIENTE',
        token:data.secure_token || data.secureToken || data.token || data.secure_token_panel || data.secureTokenPanel || ''
      };
    }

    if (!config.supabaseUrl || !config.supabaseAnonKey) return '';
    const payload = {
      folio,
      secure_token:fallbackToken,
      channel:'web',
      status:'draft',
      catalog_service_id:service.id,
      service_slug:service.slug,
      service_name:service.name,
      service_type:service.type,
      service_date:form.date,
      pickup_time:form.pickupTime || form.pickup_time || '',
      pickup_location:form.pickup,
      pax,
      price_per_person:servicePrice(service),
      quote_snapshot:service.quote || null,
      currency:'MXN',
      client_snapshot:{
        fullName:form.fullName,
        phone:form.phone,
        language:form.language
      },
      notes:[form.room ? `Habitacion: ${form.room}` : '', form.notes || ''].filter(Boolean).join('\n')
    };
    const res = await fetch(`${config.supabaseUrl}/rest/v1/bookings`, {
      method:'POST',
      headers:{
        apikey:config.supabaseAnonKey,
        Authorization:`Bearer ${config.supabaseAnonKey}`,
        'Content-Type':'application/json',
        Prefer:'return=representation'
      },
      body:JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('booking insert failed');
    const rows = await res.json();
    return {
      folio:rows?.[0]?.folio || rows?.[0]?.voucher_code || folio,
      token:rows?.[0]?.secure_token || rows?.[0]?.secure_token_panel || rows?.[0]?.extra_data?.secure_token || fallbackToken
    };
  }

  function renderTour(){
    const slug = qs.get('slug') || services[0].slug;
    const service = services.find(s => s.slug === slug && isPublished(s)) || services.find(isPublished) || services[0];
    const gallery = serviceGallery(service).length ? serviceGallery(service) : [serviceCover(service)];
    const minPax = serviceMin(service);
    const maxPax = serviceMax(service);
    const pricePp = servicePrice(service);
    currentPax = Math.max(minPax, Math.min(4, maxPax));
    let includeTaxi = service.type === 'activity' || service.type === 'inhouse';
    const initialQuote = serviceQuote(service, currentPax, includeTaxi);
    const zoneOptions = coverageZones.map(zone => `<option value="${escapeHtml(zone)}">${escapeHtml(zone)}</option>`).join('');
    const bookingIntro = service.type === 'activity'
      ? 'Reserva la actividad del aliado y agrega taxi privado para llegar.'
      : service.type === 'transfer'
        ? 'Tarifa por capacidad de vehiculo. El precio cambia segun pasajeros.'
        : 'Precio por persona para tour o experiencia curada.';
    document.title = `${service.name} | Malink Concierge`;
    $('#tour-detail').innerHTML = `<section class="tour-hero">
      <div class="tour-cover"><img src="${escapeHtml(serviceCover(service))}" alt="${escapeHtml(service.name)}"></div>
      <div class="tour-summary">
        <span class="pill">${typeLabel(service.type)}</span>
        <h1>${escapeHtml(service.name)}</h1>
        <p class="tagline">${escapeHtml(service.description)}</p>
        <div class="meta-row"><span>${escapeHtml(service.city)}</span><span>${escapeHtml(service.duration)}</span><span>${minPax}-${maxPax} personas</span></div>
      </div>
    </section>
    <section class="tour-main">
      <div class="detail-stack">
        <div class="detail-section"><h2>Galeria</h2><div class="gallery">${gallery.map(url => `<div class="gallery-tile"><img src="${escapeHtml(url)}" alt="${escapeHtml(service.name)}" loading="lazy"></div>`).join('')}</div></div>
        <div class="detail-section"><h2>Itinerario</h2><div class="timeline">${serviceItinerary(service).map((item,i)=>`<article class="timeline-item"><span class="timeline-num">${i+1}</span><div class="timeline-body">${item.time?`<p class="muted">${escapeHtml(item.time)}</p>`:''}<h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(itineraryNote(item))}</p>${item.price?`<span class="pill">${escapeHtml(item.price)}</span>`:''}</div></article>`).join('')}</div></div>
        <div class="detail-section"><h2>Que incluye / No incluye</h2><div class="two-col"><ul class="check-list">${serviceIncludes(service).map(t=>`<li><span class="mark y">✓</span><span>${escapeHtml(t)}</span></li>`).join('')}</ul><ul class="check-list">${serviceNotIncludes(service).map(t=>`<li><span class="mark n">×</span><span>${escapeHtml(t)}</span></li>`).join('')}</ul></div></div>
        <div class="detail-section"><h2>Politicas</h2><ul class="check-list">${servicePolicies(service).map(t=>`<li><span class="mark y">i</span><span>${escapeHtml(t)}</span></li>`).join('')}</ul></div>
      </div>
      <aside class="booking-card">
        <h2>Reserva facil</h2>
        <p class="muted">${escapeHtml(bookingIntro)}</p>
        <p class="price-big" id="price-total">${fmtPrice(initialQuote.total)}</p>
        <div class="currency-row"><button type="button" data-currency="MXN" class="is-active">MXN</button><button type="button" data-currency="USD">USD</button></div>
        <div class="pax-row"><span>Personas</span><button type="button" data-pax="-1">−</button><strong id="pax-count">${currentPax}</strong><button type="button" data-pax="1">+</button></div>
        ${initialQuote.taxi?.enabled ? `<label class="taxi-toggle detail-taxi-toggle"><input id="detail-include-taxi" type="checkbox" ${includeTaxi ? 'checked' : ''}><span><strong>Agregar taxi privado</strong><small>${escapeHtml(initialQuote.taxi.note || 'Cotizacion estimada por zona.')}</small></span></label>` : ''}
        <div class="detail-breakdown" id="detail-breakdown"></div>
        <form class="booking-form" id="booking-form">
          <input name="fullName" required placeholder="Nombre completo">
          <input name="phone" required placeholder="WhatsApp con codigo de pais">
          <select name="language"><option>Español</option><option>English</option><option>Français</option><option>Português</option></select>
          <label class="field"><span>Fecha del servicio</span><input name="date" required type="date"></label>
          <label class="field"><span>Horario deseado de pickup</span><input name="pickupTime" required type="time"></label>
          <select name="originZone" required><option value="">Zona donde te hospedas</option>${zoneOptions}</select>
          <input name="pickup" required placeholder="Hotel o punto de pickup">
          <input name="room" placeholder="Habitacion (opcional)">
          <textarea name="notes" placeholder="Notas adicionales"></textarea>
          <button class="button" type="submit">Solicitar por WhatsApp</button>
          <p class="form-note">La solicitud puede crear folio si la funcion publica esta conectada al panel. Si falla, WhatsApp abre de todos modos.</p>
          <div class="notice" id="booking-status" hidden></div>
        </form>
      </aside>
    </section>`;

    function refreshPrice(){
      includeTaxi = !!($('#detail-include-taxi')?.checked);
      const quote = serviceQuote(service, currentPax, includeTaxi);
      $('#pax-count').textContent = currentPax;
      $('#price-total').textContent = fmtPrice(quote.total);
      $('#detail-breakdown').innerHTML = `
        <div class="breakdown-title"><strong>Desglose estimado</strong><span>${typeLabel(service.type)}</span></div>
        ${quote.lines.map(line => `<div class="breakdown-line"><div><b>${escapeHtml(line.label)}</b><small>${escapeHtml(line.note || '')}</small><em>Paga a: ${escapeHtml(line.payTo || 'Proveedor')}</em></div><strong>${fmtPrice(line.amount)}</strong></div>`).join('')}
        ${quote.mode !== 'vehicle' ? `<div class="breakdown-line subtle"><div><b>Precio publico por persona</b><small>Base del servicio antes de sumar taxi u otros extras</small></div><strong>${fmtPrice(servicePrice(service))}</strong></div>` : ''}
        <div class="breakdown-total"><span>Total estimado</span><strong>${fmtPrice(quote.total)}</strong></div>
        <div class="breakdown-per-person"><span>Total por persona</span><strong>${fmtPrice(quote.total / currentPax)}</strong></div>
        ${quote.mode === 'activity_plus_taxi' ? '<p class="breakdown-note">Actividad y taxi se muestran separados para que el visitante entienda que paga cada proveedor.</p>' : ''}
        ${quote.mode === 'vehicle' ? '<p class="breakdown-note">Ejemplo por capacidad de vehiculo. La zona exacta puede ajustar la tarifa final.</p>' : ''}
      `;
      return quote;
    }
    $$('.currency-row button').forEach(btn => btn.addEventListener('click', () => {
      currentCurrency = btn.dataset.currency;
      $$('.currency-row button').forEach(b => b.classList.toggle('is-active', b === btn));
      refreshPrice();
    }));
    $$('.pax-row button').forEach(btn => btn.addEventListener('click', () => {
      currentPax = Math.max(minPax, Math.min(maxPax, currentPax + Number(btn.dataset.pax)));
      refreshPrice();
    }));
    $('#detail-include-taxi')?.addEventListener('change', refreshPrice);
    refreshPrice();
    $('#booking-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = Object.fromEntries(new FormData(event.currentTarget).entries());
      const quote = refreshPrice();
      const status = $('#booking-status');
      status.hidden = false;
      status.textContent = 'Preparando solicitud...';
      let bookingResult = { folio:'', token:'' };
      try {
        bookingResult = await createPublicBooking({...service, quote}, form, currentPax);
      } catch (error) {
        bookingResult = { folio:'', token:'' };
      }
      const folio = bookingResult.folio || '';
      const passUrl = publicPassUrl(folio, bookingResult.token);
      status.textContent = folio ? `Solicitud creada con folio ${folio}. Abriendo WhatsApp...` : 'No se pudo crear folio automatico. Abriendo WhatsApp sin bloquear al cliente...';
      const quoteLines = quote.lines.map(line => `- ${line.label}: ${fmtMXN(line.amount)} (${line.payTo})`).join('%0A');
      const passLine = passUrl ? `Ver tu Malink Pass:%0A${passUrl}%0A` : '';
      const message = `Hola Malink Concierge, acabo de solicitar:%0A%0A${folio ? `Folio: ${folio}%0A` : ''}${passLine}Servicio: ${service.name}%0AFecha: ${form.date}%0AHora pickup: ${form.pickupTime}%0APersonas: ${currentPax}%0AZona: ${form.originZone}%0AHotel: ${form.pickup}%0ATotal estimado: ${fmtMXN(quote.total)}%0A${quoteLines}%0AMi WhatsApp: ${form.phone}%0A%0APueden confirmar disponibilidad y precio final?`;
      location.href = whatsappHref(decodeURIComponent(message));
    });
  }

  function renderAllies(){
    const segments = ['Todos', ...new Set(allies.filter(isPublished).map(a => a.cat).filter(Boolean))];
    let state = {segment:'', q:''};
    $('#ally-segment-filter').innerHTML = segments.map((seg,i)=>`<button class="${i===0?'is-active':''}" data-ally-segment="${i===0?'':escapeHtml(seg)}">${escapeHtml(seg)}</button>`).join('');
    function levelLabel(level){ return {1:'Verificado',2:'Aliado local',3:'Signature'}[level] || 'Aliado'; }
    function allyServices(ally){ return Array.isArray(ally.services) ? ally.services : []; }
    function serviceAmount(service){
      if (typeof service.price === 'number') return service.price;
      const raw = String(service.price || service.cprice || '').replace(/,/g,'');
      const match = raw.match(/\d+(\.\d+)?/);
      return match ? Number(match[0]) : 0;
    }
    function servicePricing(service){
      return service.pricing || service.price_type || service.ptype || 'per_person';
    }
    function pricingLabel(service){
      return servicePricing(service) === 'per_group' ? 'por grupo' : 'por persona';
    }
    function taxiData(ally){
      return ally.taxi_private || ally.taxiPrivate || ally.taxi || { enabled:false, price_group:0, capacity:4, label:'Taxi privado con anfitrion local', note:'' };
    }
    function cover(ally){
      return ally.cover_image_url || ally.coverUrl || ally.gallery_urls?.[0] || ally.galleryUrls?.[0] || 'assets/playa-coast-web.jpg';
    }
    function gallery(ally){
      const raw = Array.isArray(ally.gallery_urls) && ally.gallery_urls.length ? ally.gallery_urls : ally.galleryUrls;
      const urls = Array.isArray(raw) && raw.length ? raw : [cover(ally)];
      return urls.slice(0,4);
    }
    function card(ally){
      const firstService = allyServices(ally)[0];
      const taxi = taxiData(ally);
      return `<article class="ally-card travel-ally-card">
        <button class="ally-photo" type="button" data-ally-id="${escapeHtml(ally.id)}" aria-label="Ver ${escapeHtml(ally.name)}">
          <img src="${escapeHtml(cover(ally))}" alt="${escapeHtml(ally.name)}" loading="lazy">
          <span class="photo-badge">${escapeHtml(ally.subcat || ally.cat)}</span>
          <span class="rating-badge">${levelLabel(ally.level)}</span>
        </button>
        <div class="ally-card-body">
          <div class="card-top"><span class="ally-icon">${escapeHtml(ally.emoji)}</span><span class="price-pill">${firstService ? `Desde ${fmtMXN(serviceAmount(firstService))}` : 'Cotizar'}</span></div>
          <h3>${escapeHtml(ally.name)}</h3>
          <p class="tagline">${escapeHtml(allyDescription(ally))}</p>
          <div class="meta-row"><span>${escapeHtml(ally.cat)}</span><span>${escapeHtml(ally.city)}</span><span>${escapeHtml(ally.hours || 'Horario por confirmar')}</span></div>
          <div class="ally-mini-menu">${allyServices(ally).slice(0,3).map(s => `<span>${escapeHtml(s.name)} · ${fmtMXN(serviceAmount(s))}</span>`).join('')}</div>
          ${taxi.enabled ? `<p class="ally-taxi-hint">+ opcion de taxi privado con anfitrion local</p>` : ''}
          <div class="ally-actions"><button class="button secondary" type="button" data-ally-id="${escapeHtml(ally.id)}">Ver servicios</button><a class="button" href="${whatsappHref(`Hola, me interesa ${ally.name} - ${firstService?.name || 'servicio aliado'}`)}">Solicitar</a></div>
        </div>
      </article>`;
    }
    function apply(){
      const q = state.q.toLowerCase().trim();
      const filtered = allies.filter(isPublished)
        .filter(a => !state.segment || a.cat === state.segment)
        .filter(a => !q || [a.name,a.cat,a.subcat,a.city,allyDescription(a)].join(' ').toLowerCase().includes(q));
      $('#allies-grid').innerHTML = filtered.map(card).join('') || '<p class="muted">No encontramos aliados con esos filtros.</p>';
    }
    $('#ally-segment-filter').addEventListener('click', e => {
      const btn = e.target.closest('[data-ally-segment]');
      if (!btn) return;
      state.segment = btn.dataset.allySegment;
      $$('[data-ally-segment]').forEach(b => b.classList.toggle('is-active', b === btn));
      apply();
    });
    $('#ally-query').addEventListener('input', e => { state.q = e.target.value; apply(); });
    $('#allies-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-ally-id]');
      if (!btn) return;
      const ally = allies.find(a => a.id === btn.dataset.allyId);
      const services = allyServices(ally);
      const selected = services[0];
      const taxi = taxiData(ally);
      const galleryUrls = gallery(ally);
      const zoneOptions = coverageZones.map(zone => `<option value="${escapeHtml(zone)}">${escapeHtml(zone)}</option>`).join('');
      $('#ally-modal-content').innerHTML = `<div class="modal-body ally-detail">
        <div class="ally-detail-hero">
          <img src="${escapeHtml(galleryUrls[0])}" alt="${escapeHtml(ally.name)}">
          <div>
            <span class="level-badge">${levelLabel(ally.level)}</span>
            <h2>${escapeHtml(ally.name)}</h2>
            <p class="tagline">${escapeHtml(allyDescription(ally))}</p>
            <div class="meta-row"><span>${escapeHtml(ally.city)}</span><span>${escapeHtml(ally.hours || 'Horario por confirmar')}</span><span>${escapeHtml(ally.langs || 'ES')}</span></div>
          </div>
        </div>
        <div class="ally-gallery">${galleryUrls.map(url => `<img src="${escapeHtml(url)}" alt="${escapeHtml(ally.name)}" loading="lazy">`).join('')}</div>
        <div class="ally-booking-grid">
          <section>
            <h3>Menu de servicios reservables</h3>
            <div class="ally-service-options">
              ${services.map((s,index)=>`<label class="ally-service-option">
                <input type="radio" name="ally-service" value="${escapeHtml(s.id || s.name)}" ${index===0?'checked':''}>
                <span><strong>${escapeHtml(s.name)}</strong><small>${escapeHtml(s.desc || '')}</small><em>${escapeHtml(s.duration || '')}</em></span>
                <b>${fmtMXN(serviceAmount(s))} <small>${pricingLabel(s)}</small></b>
              </label>`).join('')}
            </div>
            <h3>Incluye / no incluye</h3>
            <ul class="check-list">${(ally.inc || []).map(i=>`<li><span class="mark ${i.y?'y':'n'}">${i.y?'✓':'×'}</span><span>${escapeHtml(i.t)}</span></li>`).join('')}</ul>
          </section>
          <aside class="ally-reserve-box">
            <h3>Armar solicitud</h3>
            <div class="currency-row ally-currency-row"><button type="button" data-ally-currency="MXN" class="is-active">MXN</button><button type="button" data-ally-currency="USD">USD</button></div>
            <label class="field inline"><span>Personas</span><input id="ally-pax" type="number" min="1" value="4"></label>
            <label class="field inline"><span>Zona / hotel</span><select id="ally-origin-zone"><option value="">Selecciona zona</option>${zoneOptions}</select></label>
            <label class="field inline"><span>Hotel o alojamiento</span><input id="ally-hotel" placeholder="Nombre del hotel"></label>
            <label class="field inline"><span>Habitacion</span><input id="ally-room" placeholder="Opcional"></label>
            <label class="field inline"><span>WhatsApp</span><input id="ally-phone" placeholder="+52..."></label>
            ${taxi.enabled ? `<label class="taxi-toggle"><input id="ally-taxi" type="checkbox" checked><span><strong>${escapeHtml(taxi.label || 'Taxi privado con anfitrion local')}</strong><small>${escapeHtml(taxi.note || '')}</small></span></label>` : ''}
            ${taxi.enabled ? `<div class="trip-toggle" id="ally-trip-type"><button type="button" class="is-active" data-trip-type="roundtrip">Ida y vuelta</button><button type="button" data-trip-type="oneway">Solo ida</button></div>` : ''}
            <div class="ally-breakdown" id="ally-breakdown"></div>
            <a class="button" id="ally-whatsapp" href="#">Solicitar por WhatsApp</a>
          </aside>
        </div>
      </div>`;
      const modal = $('#ally-modal');
      const updateBreakdown = () => {
        const serviceId = modal.querySelector('input[name="ally-service"]:checked')?.value;
        const service = services.find(s => String(s.id || s.name) === serviceId) || selected || {};
        const pax = Math.max(1, Number($('#ally-pax')?.value || 1));
        const displayCurrency = modal.dataset.currency || 'MXN';
        const format = (amount) => displayCurrency === 'USD' ? `$${usd.format(amount / exchangeRate)} USD` : fmtMXN(amount);
        const serviceBase = serviceAmount(service);
        const serviceTotal = servicePricing(service) === 'per_group' ? serviceBase : serviceBase * pax;
        const includeTaxi = !!($('#ally-taxi')?.checked);
        const tripType = modal.dataset.tripType || 'roundtrip';
        const taxiBase = Number(taxi.price_group || 0);
        const taxiTotal = includeTaxi ? (tripType === 'oneway' ? Math.round(taxiBase * 0.55) : taxiBase) : 0;
        const total = serviceTotal + taxiTotal;
        const totalPerPerson = total / pax;
        const originZone = $('#ally-origin-zone')?.value || '';
        const hotel = $('#ally-hotel')?.value || '';
        const room = $('#ally-room')?.value || '';
        const phone = $('#ally-phone')?.value || '';
        $('#ally-breakdown').innerHTML = `
          <p><span>${escapeHtml(service.name || 'Servicio')}</span><strong>${format(serviceTotal)}</strong></p>
          <small>${pricingLabel(service)} · ${pax} persona${pax === 1 ? '' : 's'}</small>
          ${includeTaxi ? `<p><span>${escapeHtml(taxi.label || 'Taxi privado')}</span><strong>${format(taxiTotal)}</strong></p><small>${tripType === 'oneway' ? 'Solo ida' : 'Ida y vuelta'} · tarifa preliminar por zona${originZone ? ` · origen: ${escapeHtml(originZone)}` : ''}</small>` : ''}
          <hr>
          <p><span>Total estimado</span><strong>${format(total)}</strong></p>
          <p><span>Total por persona</span><strong>${format(totalPerPerson)}</strong></p>
          <small>Para tarifa exacta necesitamos hotel/zona. En la siguiente fase esto saldra de la matriz de tarifas.</small>
        `;
        $('#ally-whatsapp').href = whatsappHref(`Hola, me interesa ${ally.name} - ${service.name || 'servicio aliado'}\n\nPersonas: ${pax}\nZona/hotel: ${originZone || 'por confirmar'} ${hotel ? `- ${hotel}` : ''}\nHabitacion: ${room || 'N/A'}\nWhatsApp: ${phone || 'por confirmar'}\nTaxi privado: ${includeTaxi ? 'Si' : 'No'}\nTipo de viaje: ${tripType === 'oneway' ? 'Solo ida' : 'Ida y vuelta'}\nTotal estimado: ${fmtMXN(total)} (${displayCurrency === 'USD' ? format(total) : 'MXN'})\nTotal por persona: ${fmtMXN(totalPerPerson)}\n\nPueden confirmar disponibilidad y tarifa final?`);
      };
      modal.querySelectorAll('input[name="ally-service"], #ally-pax, #ally-taxi, #ally-origin-zone, #ally-hotel, #ally-room, #ally-phone').forEach(input => input.addEventListener('input', updateBreakdown));
      modal.querySelectorAll('[data-ally-currency]').forEach(btn => btn.addEventListener('click', () => {
        modal.dataset.currency = btn.dataset.allyCurrency;
        modal.querySelectorAll('[data-ally-currency]').forEach(b => b.classList.toggle('is-active', b === btn));
        updateBreakdown();
      }));
      modal.querySelectorAll('[data-trip-type]').forEach(btn => btn.addEventListener('click', () => {
        modal.dataset.tripType = btn.dataset.tripType;
        modal.querySelectorAll('[data-trip-type]').forEach(b => b.classList.toggle('is-active', b === btn));
        updateBreakdown();
      }));
      updateBreakdown();
      $('#ally-modal').showModal();
    });
    $('[data-close-modal]').addEventListener('click', () => $('#ally-modal').close());
    apply();
  }

  async function maybeLoadSupabase(){
    if (!config.supabaseAnonKey) {
      try {
        const localAllies = JSON.parse(localStorage.getItem('mlk_allies') || '[]');
        if (Array.isArray(localAllies) && localAllies.length) allies = localAllies;
      } catch (error) {}
    }

    if (!config.supabaseUrl || !config.supabaseAnonKey) return;
    const serviceUrl = `${config.supabaseUrl}/rest/v1/catalog_services?is_published=eq.true&select=*&order=created_at.desc`;
    const allyUrl = `${config.supabaseUrl}/rest/v1/allies?is_published=eq.true&select=*`;
    const legacyServiceUrl = `${config.supabaseUrl}/rest/v1/catalog_services?editorial_status=eq.published&select=*&order=created_at.desc`;
    const legacyAllyUrl = `${config.supabaseUrl}/rest/v1/allies?editorial_status=eq.published&select=*`;
    const headers = { apikey:config.supabaseAnonKey, Authorization:`Bearer ${config.supabaseAnonKey}` };
    async function loadPublished(url, legacyUrl){
      let response = await fetch(url,{headers});
      let rows = response.ok ? await response.json().catch(() => []) : [];
      if (!Array.isArray(rows) || !rows.length) {
        response = await fetch(legacyUrl,{headers});
        rows = response.ok ? await response.json().catch(() => []) : [];
      }
      return Array.isArray(rows) ? rows.filter(isPublicPublished) : [];
    }
    const [svcResult, allyResult] = await Promise.allSettled([
      loadPublished(serviceUrl, legacyServiceUrl),
      loadPublished(allyUrl, legacyAllyUrl)
    ]);

    if (svcResult.status === 'fulfilled' && svcResult.value.length) {
      services = svcResult.value;
    }
    if (allyResult.status === 'fulfilled' && allyResult.value.length) {
      allies = allyResult.value;
    }
  }

  function initLinks(){
    $$('.js-whatsapp-link').forEach(link => {
      link.href = whatsappHref('Hola Malink Concierge, quiero informacion sobre sus servicios.');
    });
  }

  function initPublicLanguage(){
    if (document.body.dataset.page !== 'home') return;
    const copy = {
      es:{
        heroLang:'ES / EN',
        heroEyebrow:'CONCIERGE LOCAL · RIVIERA MAYA',
        heroTitle:'Tu viaje en Riviera Maya, acompañado por un concierge local.',
        heroLead:'Traslados privados, taxis, tours y actividades con aliados locales. Elige tu experiencia, agrega transporte cuando lo necesites y confirma todo por WhatsApp.',
        searchLabel:'Que estas buscando?',
        searchPlaceholder:'Traslado aeropuerto, cenote, catamaran, beach club',
        typeLabel:'Tipo de servicio',
        areaLabel:'Zona',
        searchButton:'Explorar',
        choiceTransferTitle:'Traslados y taxis privados',
        choiceTransferText:'Aeropuerto, hoteles, cenotes y viajes redondos.',
        choiceTourTitle:'Tours',
        choiceTourText:'Rutas curadas con operadores locales.',
        choiceActivityTitle:'Actividades y aliados',
        choiceActivityText:'Reserva la experiencia y el taxi para llegar.',
        step1:'Elige un servicio o lugar local',
        step2:'Ve lo que cobra cada proveedor',
        step3:'Agrega transporte privado por zona',
        step4:'Confirma por WhatsApp con Malink Pass',
        explainEyebrow:'SIMPLE PARA EL VIAJERO',
        explainTitle:'Un concierge local para elegir, reservar y moverte mejor.',
        explainNote:'Te ayudamos a comparar opciones reales de la zona, entender precios y coordinar transporte cuando lo necesitas. Cercano, claro y con sabor local.',
        flow1Label:'Precio oficial del lugar',
        flow1Title:'Accesos o servicios por persona',
        flow1Text:'Mostramos el precio del aliado segun personas, boletos o paquete elegido.',
        flow2Label:'Cotizacion de taxi privado',
        flow2Title:'Viaje redondo por zona',
        flow2Text:'El traslado se calcula aparte segun zona, ruta, pasajeros y tipo de servicio.',
        flow3Label:'Voucher claro',
        flow3Title:'Total desglosado',
        flow3Text:'El Malink Pass muestra que paga el cliente, a quien corresponde y que incluye.',
        coverageLabel:'Cobertura actual',
        opsEyebrow:'ALIADO OPERATIVO · TAXIS',
        opsTitle:'Apoyo operativo de movilidad en Tulum.',
        opsText:'Flywheel nos acompaña como socio operativo local para solicitudes de taxi en Tulum. Malink coordina la atencion, el seguimiento y la experiencia concierge del viajero.',
        opsFuture:'Malink By Flywheel',
        aboutEyebrow:'QUIENES SOMOS',
        aboutTitle:'Una vitrina local para viajar mejor y apoyar a la Riviera Maya.',
        aboutText:'Conectamos viajeros con traslados, tours, actividades y servicios de aliados locales. Buscamos que el turista reciba una experiencia clara y calida, y que el comercio local tenga mas oportunidades de venta organizada.',
        about1Title:'Calidez local',
        about1Text:'Atencion humana, recomendaciones utiles y seguimiento por WhatsApp.',
        about2Title:'Comercio conectado',
        about2Text:'Aliados, establecimientos y operadores con servicios faciles de reservar.',
        about3Title:'Precios claros',
        about3Text:'Desglose entre experiencia, proveedor y transporte antes de confirmar.',
        popularEyebrow:'POPULAR AHORA',
        popularTitle:'Empieza por el servicio que necesitas.',
        openCatalog:'Abrir catalogo completo',
        picksEyebrow:'SELECCION MALINK',
        picksTitle:'Opciones curadas para viajeros primerizos.',
        pathsEyebrow:'PARA ENTENDER RAPIDO',
        pathsTitle:'Que puedo reservar con Malink?',
        path1Label:'Servicio Malink',
        path1Title:'Traslados y taxis privados',
        path1Text:'Servicio directo para moverte seguro entre aeropuerto, hotel, tours y establecimientos.',
        path1Cta:'Ver traslados',
        path2Label:'Experiencia curada',
        path2Title:'Tours',
        path2Text:'Rutas completas con operadores locales: cultura, cenotes, playa y naturaleza.',
        path2Cta:'Ver tours',
        path3Label:'Establecimiento aliado',
        path3Title:'Actividades y lugares',
        path3Text:'Actividades de aliados donde puedes reservar acceso, servicio y transporte privado.',
        path3Cta:'Ver actividades',
        path4Label:'Aliado local',
        path4Title:'Servicios in-house',
        path4Text:'Servicios que llegan a villas, hoteles o alojamientos: wellness, chef, asistencia y mas.',
        path4Cta:'Ver in-house',
        moodEyebrow:'LOCAL, REAL Y FACIL',
        moodTitle:'Riviera Maya sin adivinar.',
        moodNote:'La imagen debe sentirse aspiracional pero util: lugares reales, traslados claros y experiencias que el viajero puede reservar.',
        ctaEyebrow:'NECESITAS AYUDA?',
        ctaTitle:'No sabes que elegir? Pregunta a tu concierge local.',
        ctaText:'Cuentanos fechas, grupo y estilo de viaje. Te recomendamos opciones y dejamos claro que se paga al proveedor y que se paga por traslado.',
        intakeName:'Nombre',
        intakeWhatsapp:'WhatsApp',
        intakeStay:'Hotel o zona',
        intakePeople:'Personas',
        intakeStyle:'Que te gustaria hacer?',
        intakeButton:'Hablar con concierge',
        faqEyebrow:'PREGUNTAS RAPIDAS',
        faqTitle:'Antes de reservar.',
        faq1Q:'Puedo reservar actividad y taxi juntos?',
        faq1A:'Si. Te mostramos el precio del aliado y el traslado privado por separado para que sepas que corresponde a cada proveedor.',
        faq2Q:'Necesito cuenta para reservar?',
        faq2A:'Para solicitar formalmente una reserva usaremos cuenta con Google, asi protegemos tus datos y damos seguimiento con Malink Pass.',
        faq3Q:'El precio del taxi es final?',
        faq3A:'La cotizacion depende de tu hotel, zona, horario y si es solo ida o viaje redondo. Siempre confirmamos antes de emitir el voucher.',
        faq4Q:'Que es Malink Pass?',
        faq4A:'Es tu voucher digital con folio, datos del servicio, desglose de pago y seguimiento operativo.',
        faq5Q:'Puedo pedir recomendaciones?',
        faq5A:'Si. Puedes escribirnos por WhatsApp y te orientamos segun tu hotel, fechas, presupuesto y estilo de viaje.',
        faq6Q:'Trabajan con negocios locales?',
        faq6A:'Si. Integramos aliados locales con servicios claros para que el viajero reserve mejor y la economia local reciba mas oportunidades.'
      },
      en:{
        heroLang:'EN / ES',
        heroEyebrow:'LOCAL CONCIERGE · RIVIERA MAYA',
        heroTitle:'Your Riviera Maya trip, supported by a local concierge.',
        heroLead:'Private transfers, taxis, tours and activities with local partners. Choose your experience, add transportation when needed and confirm everything by WhatsApp.',
        searchLabel:'What are you looking for?',
        searchPlaceholder:'Airport transfer, cenote, catamaran, beach club',
        typeLabel:'Service type',
        areaLabel:'Area',
        searchButton:'Explore',
        choiceTransferTitle:'Transfers & private taxis',
        choiceTransferText:'Airport, hotels, cenotes and round trips.',
        choiceTourTitle:'Tours',
        choiceTourText:'Curated routes with local operators.',
        choiceActivityTitle:'Activities & partners',
        choiceActivityText:'Book the experience and the ride to get there.',
        step1:'Pick a service or local place',
        step2:'See what each provider charges',
        step3:'Add private transportation by zone',
        step4:'Confirm by WhatsApp with Malink Pass',
        explainEyebrow:'SIMPLE FOR TRAVELERS',
        explainTitle:'A local concierge to help you choose, book and move better.',
        explainNote:'We help you compare real local options, understand prices and coordinate transportation when needed. Friendly, clear and local.',
        flow1Label:'Official venue price',
        flow1Title:'Access or services per person',
        flow1Text:'We show the partner price based on people, tickets or the selected package.',
        flow2Label:'Private taxi quote',
        flow2Title:'Round trip by zone',
        flow2Text:'Transportation is calculated separately by area, route, passengers and service type.',
        flow3Label:'Clear voucher',
        flow3Title:'Total breakdown',
        flow3Text:'Malink Pass shows what the guest pays, who receives it and what is included.',
        coverageLabel:'Current coverage',
        opsEyebrow:'OPERATING PARTNER · TAXIS',
        opsTitle:'Mobility operations support in Tulum.',
        opsText:'Flywheel supports us as a local operating partner for taxi requests in Tulum. Malink coordinates the concierge service, traveler follow-up and experience.',
        opsFuture:'Malink By Flywheel',
        aboutEyebrow:'WHO WE ARE',
        aboutTitle:'A local showcase to travel better and support Riviera Maya.',
        aboutText:'We connect travelers with transfers, tours, activities and local partner services. Our goal is a clear, warm guest experience while helping local businesses receive better organized requests.',
        about1Title:'Local warmth',
        about1Text:'Human support, useful recommendations and WhatsApp follow-up.',
        about2Title:'Connected commerce',
        about2Text:'Partners, venues and operators with services that are easy to book.',
        about3Title:'Clear pricing',
        about3Text:'A breakdown between experience, provider and transportation before confirming.',
        popularEyebrow:'POPULAR NOW',
        popularTitle:'Start with the service you need.',
        openCatalog:'Open full catalog',
        picksEyebrow:'MALINK PICKS',
        picksTitle:'Curated options for first-time visitors.',
        pathsEyebrow:'QUICK GUIDE',
        pathsTitle:'What can I book with Malink?',
        path1Label:'Malink service',
        path1Title:'Transfers & private taxis',
        path1Text:'Direct service to move safely between airport, hotel, tours and partner venues.',
        path1Cta:'View transfers',
        path2Label:'Curated experience',
        path2Title:'Tours',
        path2Text:'Full routes with local operators: culture, cenotes, beach and nature.',
        path2Cta:'View tours',
        path3Label:'Partner venue',
        path3Title:'Activities & places',
        path3Text:'Partner activities where you can book access, service and private transportation.',
        path3Cta:'View activities',
        path4Label:'Local partner',
        path4Title:'In-house services',
        path4Text:'Services delivered to villas, hotels or stays: wellness, chef, assistance and more.',
        path4Cta:'View in-house',
        moodEyebrow:'LOCAL, REAL, EASY',
        moodTitle:'Riviera Maya without guessing.',
        moodNote:'The visual experience should feel useful and aspirational: real places, clear transfers and bookable experiences.',
        ctaEyebrow:'NEED HELP?',
        ctaTitle:'Not sure what to choose? Ask your local concierge.',
        ctaText:'Tell us your dates, group and travel style. We recommend options and make clear what goes to the provider and what goes to transportation.',
        intakeName:'Name',
        intakeWhatsapp:'WhatsApp',
        intakeStay:'Hotel or area',
        intakePeople:'People',
        intakeStyle:'What would you like to do?',
        intakeButton:'Talk to concierge',
        faqEyebrow:'QUICK QUESTIONS',
        faqTitle:'Before you book.',
        faq1Q:'Can I book the activity and taxi together?',
        faq1A:'Yes. We show the partner price and private transportation separately so you know what goes to each provider.',
        faq2Q:'Do I need an account to book?',
        faq2A:'For formal booking requests we will use Google sign-in, so your details are protected and tracked with Malink Pass.',
        faq3Q:'Is the taxi price final?',
        faq3A:'The quote depends on your hotel, area, schedule and whether it is one-way or round trip. We always confirm before issuing the voucher.',
        faq4Q:'What is Malink Pass?',
        faq4A:'It is your digital voucher with a folio, service details, payment breakdown and operational follow-up.',
        faq5Q:'Can I ask for recommendations?',
        faq5A:'Yes. Message us on WhatsApp and we guide you based on your hotel, dates, budget and travel style.',
        faq6Q:'Do you work with local businesses?',
        faq6A:'Yes. We connect local partners with clear services so travelers can book better and the local economy gets more opportunities.'
      }
    };

    function setLang(lang){
      const dict = copy[lang] || copy.es;
      document.documentElement.lang = lang;
      $$('[data-i18n]').forEach(node => { if (dict[node.dataset.i18n]) node.textContent = dict[node.dataset.i18n]; });
      $$('[data-i18n-placeholder]').forEach(node => { if (dict[node.dataset.i18nPlaceholder]) node.placeholder = dict[node.dataset.i18nPlaceholder]; });
      const tabText = lang === 'en'
        ? {'web-publica.html':'Home','catalogo.html':'Catalog','tour.html':'Detail','aliados.html':'Partners','ser-aliado.html':'Local network'}
        : {'web-publica.html':'Inicio','catalogo.html':'Catalogo','tour.html':'Detalle','aliados.html':'Aliados','ser-aliado.html':'Red local'};
      $$('.tabs a').forEach(link => {
        const key = Object.keys(tabText).find(href => link.getAttribute('href') === href);
        if (key) link.textContent = tabText[key];
      });
      const typeOptions = lang === 'en'
        ? {'':'All', transfer:'Transfers / taxis', tour:'Tours', activity:'Activities', inhouse:'In-house partners'}
        : {'':'Todos', transfer:'Traslados / taxis', tour:'Tours', activity:'Actividades', inhouse:'Aliados in-house'};
      $$('select[name="type"] option').forEach(option => { option.textContent = typeOptions[option.value] || option.textContent; });
      $$('[data-public-lang]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.publicLang === lang));
      try { localStorage.setItem('malink_public_lang', lang); } catch (error) {}
    }

    const saved = (() => { try { return localStorage.getItem('malink_public_lang'); } catch (error) { return ''; } })();
    setLang(saved === 'en' ? 'en' : 'es');
    $$('[data-public-lang]').forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.publicLang)));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await maybeLoadSupabase();
    initLinks();
    initPublicLanguage();
    const page = document.body.dataset.page;
    if (page === 'home') renderHome();
    if (page === 'catalog') renderCatalog();
    if (page === 'tour') renderTour();
    if (page === 'allies') renderAllies();
  });
})();
