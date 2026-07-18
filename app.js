const CONFIG = {
  whatsapp: document.body.dataset.whatsapp || '529841536885',
  catalogUrl: 'catalogo.html'
};

const i18n = {
  es: {
    skip: 'Ir al contenido',
    'menu.open': 'Abrir menú',
    'nav.transfers': 'Traslados',
    'nav.experiences': 'Experiencias',
    'nav.tours': 'Tours privados',
    'nav.about': 'Nosotros',
    'nav.faq': 'Preguntas',
    'hero.status': 'SERVICIOS ACTIVOS AHORA',
    'hero.title': 'Tu conexión local<br>para viajar <em>mejor.</em>',
    'hero.lead': 'Traslados, tours privados y experiencias con atención humana por WhatsApp.',
    'hero.ctaServices': 'Ver servicios activos',
    'hero.ctaHelp': 'Recibir asistencia',
    'pill.transfers': 'Traslados',
    'pill.privateTours': 'Tours privados',
    'pill.experiences': 'Experiencias',
    'proof.whatsapp.title': 'Atención por WhatsApp',
    'proof.whatsapp.text': 'Disponible ahora',
    'proof.local.title': 'Proveedores locales',
    'proof.local.text': 'Servicios coordinados',
    'proof.price.title': 'Precio visible',
    'proof.price.text': 'Condiciones por producto',
    'proof.private.title': 'Servicio privado',
    'proof.private.text': 'A tu ritmo',
    'story.eyebrow': 'BOOK VISUAL',
    'story.title': 'Riviera Maya en imágenes.',
    'story.text': 'Explora lo local: mar turquesa, cenotes secretos y planes con sabor a “aquí sí era”.',
    'launch.eyebrow': 'MALINK HOY',
    'launch.title': 'Servicios disponibles para tu viaje.',
    'launch.text': '',
    'status.soon': 'PRÓXIMAMENTE',
    'status.live': 'DISPONIBLE AHORA',
    'status.catalog': 'CATÁLOGO',
    'future.eyebrow': 'UNA NUEVA FORMA DE PLANEAR',
    'future.title': 'Concierge digital',
    'future.text': 'Una herramienta para explorar más servicios, organizar tu viaje y recibir recomendaciones en un solo lugar.',
    'future.button': 'Ver más · Próximamente',
    'transfers.eyebrow': 'MOVILIDAD PRIVADA',
    'transfers.title': 'Traslados',
    'transfers.text': 'Salidas desde Playa del Carmen con vehículos según el tamaño de tu grupo.',
    'experiences.eyebrow': 'PLANES A TU RITMO',
    'experiences.title': 'Experiencias',
    'experiences.text': 'Opciones para combinar movilidad privada con actividades de la Riviera Maya.',
    'tours.eyebrow': 'VIAJES PRIVADOS',
    'tours.title': 'Tours',
    'tours.text': 'Jornadas privadas con transporte y actividades seleccionadas para conocer la región.',
    'roadmap.eyebrow': 'EN DESARROLLO',
    'roadmap.title': 'Lo que viene en Malink',
    'roadmap.text': 'Muy pronto sumaremos nuevas herramientas para que planear, reservar y dar seguimiento a tu experiencia sea todavía más fácil.',
    'roadmap.pass.text': 'Pase digital con los datos operativos del servicio.',
    'roadmap.pass.date': 'Previsto para finales de julio',
    'roadmap.concierge.title': 'Concierge digital',
    'roadmap.concierge.text': 'Recomendaciones y acompañamiento automatizado para planear mejor.',
    'roadmap.forms.title': 'Formularios web',
    'roadmap.forms.text': 'Solicitudes estructuradas para viajeros y establecimientos aliados.',
    'roadmap.inhouse.title': 'Servicios in-house',
    'roadmap.inhouse.text': 'Chef privado, wellness, celebraciones y servicios para villas, hoteles y Airbnbs.',
    'roadmap.inhouse.date': 'Muy pronto',
    'roadmap.flywheel.text': 'Operación y experiencias aliadas próximamente dentro del ecosistema Malink.',
    'about.badgeTop': 'DESDE AQUÍ',
    'about.badgeText': 'Con atención local',
    'about.eyebrow': 'QUIÉNES SOMOS',
    'about.title': 'Viajar también puede dejar algo bueno en el lugar que visitas.',
    'about.text': 'Malink conecta viajeros con transportistas y proveedores locales seleccionados. Coordinamos como agencia intermediaria y acompañamos cada solicitud con atención clara y cercana.',
    'mission.title': 'Misión',
    'mission.text': 'Conectar a cada viajero con servicios confiables, creando oportunidades para quienes hacen viva la Riviera Maya.',
    'vision.title': 'Visión',
    'vision.text': 'Ser una red de concierge local cercana y confiable que comparta la belleza, cultura e historias de la región.',
    'allies.status': 'CONTACTO DISPONIBLE',
    'allies.eyebrow': 'PARA HOTELES, AIRBNB, VILLAS Y NEGOCIOS',
    'allies.title': 'Convirtamos una recomendación en una buena experiencia.',
    'allies.text': 'Buscamos establecimientos que quieran conectar a sus huéspedes con traslados, tours y experiencias locales.',
    'allies.button': 'Hablar sobre una alianza',
    'allies.form.status': 'SOLICITUD ACTIVA',
    'allies.form.title': 'Solicitud para aliados',
    'allies.form.text': 'Déjanos tus datos y te contactamos por WhatsApp.',
    'allies.form.name': 'Nombre',
    'allies.form.place': 'Tipo de establecimiento',
    'allies.form.service': 'Tipo de servicio',
    'allies.form.button': 'Enviar solicitud por WhatsApp',
    'faq.eyebrow': 'PREGUNTAS FRECUENTES',
    'faq.title': 'Antes de solicitar',
    'faq.lead': 'Si tu duda no está aquí, la asistencia humana por WhatsApp ya está disponible.',
    'faq.q1': '¿Los servicios de esta página ya están disponibles?',
    'faq.a1': 'Sí. Las tarjetas marcadas como “Disponible ahora” corresponden a traslados, experiencias y tours que puedes solicitar mediante su enlace individual de WhatsApp Business.',
    'faq.q2': '¿Enviar un mensaje confirma mi reserva?',
    'faq.a2': 'No. Primero confirmamos disponibilidad, condiciones y precio aplicable. La reservación queda confirmada por WhatsApp después de completar el proceso indicado.',
    'faq.q3': '¿Cuándo estará disponible Malink Pass?',
    'faq.a3': 'Está previsto para finales de julio. Mientras tanto, recibirás la información y confirmación de tu servicio directamente por WhatsApp.',
    'faq.q4': '¿Quién realiza el traslado, tour o experiencia?',
    'faq.a4': 'El servicio lo ejecuta el proveedor local indicado en tu confirmación. Malink actúa como agencia intermediaria y coordina el seguimiento.',
    'contact.status': 'ASISTENCIA DISPONIBLE',
    'contact.eyebrow': 'PERSONAS REALES, RESPUESTAS CLARAS',
    'contact.title': 'Nosotros te ayudamos a armar el plan.',
    'contact.text': 'Cuéntanos qué tienes en mente y te orientamos con opciones fáciles para moverte, explorar y disfrutar la Riviera Maya.',
    'contact.button': 'Hablar por WhatsApp',
    'footer.text': 'Tu conexión local en Playa del Carmen, Tulum y la Riviera Maya.',
    'footer.active': 'Servicios activos',
    'footer.contact': 'Contacto',
    'footer.dev': 'En desarrollo',
    'footer.made': 'Hecho desde la Riviera Maya',
    'product.priceLabel': 'PRECIO PUBLICADO',
    'product.includes': 'Resumen / incluye',
    'product.link': 'Ver producto en WhatsApp',
    'product.vat': 'IVA incluido',
    'more.text': 'Mira más opciones disponibles directamente en nuestro catálogo de WhatsApp Business.',
    'more.button': 'Ver catálogo de WhatsApp',
    'more.transfers': 'Ver más traslados',
    'more.experiences': 'Ver más experiencias',
    'more.tours': 'Ver más tours',
    'group.transfer': 'Traslado',
    'group.experience': 'Experiencia',
    'group.tour': 'Tour privado',
    'booking.form.title': 'Solicitud rápida',
    'booking.form.service': 'Servicio de interés',
    'booking.form.date': 'Fecha tentativa',
    'booking.form.people': 'Personas',
    'booking.form.notes': 'Mensaje',
    'booking.form.button': 'Enviar solicitud por WhatsApp',
    toast: 'Listo'
  },
  en: {
    skip: 'Skip to content',
    'menu.open': 'Open menu',
    'nav.transfers': 'Transfers',
    'nav.experiences': 'Experiences',
    'nav.tours': 'Private tours',
    'nav.about': 'About',
    'nav.faq': 'FAQ',
    'hero.status': 'ACTIVE SERVICES NOW',
    'hero.title': 'Your local connection<br>to travel <em>better.</em>',
    'hero.lead': 'Private transfers, tours and local experiences with real WhatsApp assistance.',
    'hero.ctaServices': 'View active services',
    'hero.ctaHelp': 'Get assistance',
    'pill.transfers': 'Transfers',
    'pill.privateTours': 'Private tours',
    'pill.experiences': 'Experiences',
    'proof.whatsapp.title': 'WhatsApp support',
    'proof.whatsapp.text': 'Available now',
    'proof.local.title': 'Local providers',
    'proof.local.text': 'Coordinated services',
    'proof.price.title': 'Visible prices',
    'proof.price.text': 'Conditions per product',
    'proof.private.title': 'Private service',
    'proof.private.text': 'At your pace',
    'story.eyebrow': 'VISUAL BOOK',
    'story.title': 'Riviera Maya in images.',
    'story.text': 'Explore the local side: turquoise water, hidden cenotes and plans with a real “yes, this is the place” feeling.',
    'launch.eyebrow': 'MALINK TODAY',
    'launch.title': 'Available services for your trip.',
    'launch.text': '',
    'status.soon': 'COMING SOON',
    'status.live': 'AVAILABLE NOW',
    'status.catalog': 'CATALOG',
    'future.eyebrow': 'A NEW WAY TO PLAN',
    'future.title': 'Digital concierge',
    'future.text': 'A tool to explore more services, organize your trip and receive recommendations in one place.',
    'future.button': 'See more · Coming soon',
    'transfers.eyebrow': 'PRIVATE MOBILITY',
    'transfers.title': 'Transfers',
    'transfers.text': 'Departures from Playa del Carmen with vehicles based on your group size.',
    'experiences.eyebrow': 'PLANS AT YOUR PACE',
    'experiences.title': 'Experiences',
    'experiences.text': 'Options to combine private transportation with Riviera Maya activities.',
    'tours.eyebrow': 'PRIVATE DAY TRIPS',
    'tours.title': 'Tours',
    'tours.text': 'Private journeys with selected transportation and activities to explore the region.',
    'roadmap.eyebrow': 'IN DEVELOPMENT',
    'roadmap.title': 'What is coming to Malink',
    'roadmap.text': 'Very soon we will add new tools to make planning, booking and following up on your experience even easier.',
    'roadmap.pass.text': 'Digital pass with the operational details of your service.',
    'roadmap.pass.date': 'Expected by late July',
    'roadmap.concierge.title': 'Digital concierge',
    'roadmap.concierge.text': 'Recommendations and automated guidance to help you plan better.',
    'roadmap.forms.title': 'Web forms',
    'roadmap.forms.text': 'Structured requests for travelers and local partners.',
    'roadmap.inhouse.title': 'In-house services',
    'roadmap.inhouse.text': 'Private chef, wellness, celebrations and services for villas, hotels and Airbnbs.',
    'roadmap.inhouse.date': 'Very soon',
    'roadmap.flywheel.text': 'Partner operations and experiences coming soon within the Malink ecosystem.',
    'about.badgeTop': 'FROM HERE',
    'about.badgeText': 'With local care',
    'about.eyebrow': 'ABOUT US',
    'about.title': 'Travel can also leave something good in the place you visit.',
    'about.text': 'Malink connects travelers with selected local transportation and tourism providers. We coordinate as an intermediary agency and follow every request with clear, human support.',
    'mission.title': 'Mission',
    'mission.text': 'Connect every traveler with trusted services while creating opportunities for the people who bring Riviera Maya to life.',
    'vision.title': 'Vision',
    'vision.text': 'Become a close and reliable local concierge network that shares the beauty, culture and stories of the region.',
    'allies.status': 'CONTACT AVAILABLE',
    'allies.eyebrow': 'FOR HOTELS, AIRBNBS, VILLAS AND BUSINESSES',
    'allies.title': 'Let’s turn a recommendation into a great experience.',
    'allies.text': 'We are looking for local partners who want to connect their guests with transfers, tours and local experiences.',
    'allies.button': 'Talk about a partnership',
    'allies.form.status': 'ACTIVE REQUEST',
    'allies.form.title': 'Partner request',
    'allies.form.text': 'Leave your details and we will contact you by WhatsApp.',
    'allies.form.name': 'Name',
    'allies.form.place': 'Type of establishment',
    'allies.form.service': 'Type of service',
    'allies.form.button': 'Send request by WhatsApp',
    'faq.eyebrow': 'FAQ',
    'faq.title': 'Before requesting',
    'faq.lead': 'If your question is not here, real WhatsApp assistance is already available.',
    'faq.q1': 'Are the services on this page available now?',
    'faq.a1': 'Yes. Cards marked “Available now” are transfers, experiences and tours that you can request through their individual WhatsApp Business link.',
    'faq.q2': 'Does sending a message confirm my booking?',
    'faq.a2': 'No. We first confirm availability, conditions and the applicable price. Your booking is confirmed by WhatsApp after completing the indicated process.',
    'faq.q3': 'When will Malink Pass be available?',
    'faq.a3': 'It is expected by late July. Until then, you will receive your service details and confirmation directly by WhatsApp.',
    'faq.q4': 'Who operates the transfer, tour or experience?',
    'faq.a4': 'The service is provided by the local provider listed in your confirmation. Malink acts as an intermediary agency and coordinates follow-up.',
    'contact.status': 'ASSISTANCE AVAILABLE',
    'contact.eyebrow': 'REAL PEOPLE, CLEAR ANSWERS',
    'contact.title': 'We help you build the plan.',
    'contact.text': 'Tell us what you have in mind and we will guide you with easy options to move, explore and enjoy Riviera Maya.',
    'contact.button': 'Talk on WhatsApp',
    'footer.text': 'Your local connection in Playa del Carmen, Tulum and Riviera Maya.',
    'footer.active': 'Active services',
    'footer.contact': 'Contact',
    'footer.dev': 'In development',
    'footer.made': 'Made from Riviera Maya',
    'product.priceLabel': 'PUBLISHED PRICE',
    'product.includes': 'Summary / includes',
    'product.link': 'View product on WhatsApp',
    'product.vat': 'VAT included',
    'more.text': 'See more available options directly in our WhatsApp Business catalog.',
    'more.button': 'View WhatsApp catalog',
    'more.transfers': 'See more transfers',
    'more.experiences': 'See more experiences',
    'more.tours': 'See more tours',
    'group.transfer': 'Transfer',
    'group.experience': 'Experience',
    'group.tour': 'Private tour',
    'booking.form.title': 'Quick request',
    'booking.form.service': 'Service of interest',
    'booking.form.date': 'Tentative date',
    'booking.form.people': 'People',
    'booking.form.notes': 'Message',
    'booking.form.button': 'Send request by WhatsApp',
    toast: 'Done'
  }
};

const catalog = {
  transfers: [
    {
      title: { es: 'Traslado al Aeropuerto de Tulum', en: 'Tulum Airport Transfer' },
      image: 'assets/taxi-lagoon.jpg',
      description: { es: 'Traslado privado desde Playa del Carmen para grupos de hasta 15 pasajeros.', en: 'Private transfer from Playa del Carmen for groups of up to 15 passengers.' },
      price: 'MX$2,250',
      previousPrice: 'MX$2,500',
      priceNote: { es: 'Desde 4 pasajeros · 10% de descuento anticipado', en: 'From 4 passengers · 10% early-booking discount' },
      includes: {
        es: ['Salida desde Playa del Carmen', 'Unidad según el tamaño del grupo', 'Cotización para hasta 15 pasajeros'],
        en: ['Departure from Playa del Carmen', 'Vehicle based on group size', 'Quote available for up to 15 passengers']
      },
      link: 'https://wa.me/p/31799237413008432/5219841536885'
    },
    {
      title: { es: 'Traslado al Aeropuerto de Cancún', en: 'Cancun Airport Transfer' },
      image: 'assets/transfer-cancun-private.jpg',
      description: { es: 'Viaje cómodo, puntual y seguro desde cualquier punto de Playa del Carmen.', en: 'Comfortable, punctual and safe ride from anywhere in Playa del Carmen.' },
      price: 'MX$1,200',
      priceNote: { es: 'Hasta 4 pasajeros', en: 'Up to 4 passengers' },
      includes: {
        es: ['Recogida en Playa del Carmen', 'Traslado privado', 'Capacidad máxima: 4 pasajeros'],
        en: ['Pickup in Playa del Carmen', 'Private transfer', 'Maximum capacity: 4 passengers']
      },
      link: 'https://wa.me/p/24019850701049203/5219841536885'
    },
    {
      title: { es: 'Traslado privado al Aeropuerto de Cancún', en: 'Private Transfer to Cancun Airport' },
      image: 'assets/transfer-tulum-airport.jpg',
      description: { es: 'Taxi privado con salida puntual desde Playa del Carmen para grupos de 4 a 12 pasajeros.', en: 'Private taxi with punctual departure from Playa del Carmen for groups of 4 to 12 passengers.' },
      price: 'MX$1,200',
      priceNote: { es: 'Precio base · solicita cotización por unidad', en: 'Base price · request a quote per vehicle' },
      includes: {
        es: ['Seguro de pasajeros', 'Aire acondicionado', 'Conductor capacitado', 'Pago al abordar'],
        en: ['Passenger insurance', 'Air conditioning', 'Trained driver', 'Payment on boarding']
      },
      link: 'https://wa.me/p/10004124759711499/5219841536885'
    }
  ],
  experiences: [
    {
      title: { es: 'Traslado a catamarán en Cancún', en: 'Transfer to Cancun Catamaran' },
      image: 'assets/catamarans-cancun.jpg',
      description: { es: 'Traslado privado de Playa del Carmen a Playa Tortugas para tomar tu catamarán.', en: 'Private transfer from Playa del Carmen to Playa Tortugas for your catamaran departure.' },
      price: 'MX$1,400',
      priceNote: { es: 'Solo ida', en: 'One way' },
      includes: {
        es: ['Salida desde Playa del Carmen', 'Llegada a Playa Tortugas', 'Opción de solicitar entradas al catamarán'],
        en: ['Departure from Playa del Carmen', 'Arrival at Playa Tortugas', 'Option to request catamaran tickets']
      },
      link: 'https://wa.me/p/33009587641972829/5219841536885'
    },
    {
      title: { es: 'Kantun Chi · viaje redondo', en: 'Kantun Chi · Round Trip' },
      image: 'assets/cenote-cave.jpg',
      description: { es: 'Taxi privado desde tu hotel al parque Kantun Chi, con regreso programado a tu petición.', en: 'Private taxi from your hotel to Kantun Chi park, with return scheduled on request.' },
      price: { es: 'Desde MX$1,200', en: 'From MX$1,200' },
      priceNote: { es: '1–4 pax: $1,200 · 5–8: $2,400 · 9–14: $3,500', en: '1–4 pax: $1,200 · 5–8: $2,400 · 9–14: $3,500' },
      includes: {
        es: ['Recogida en el hotel', 'Viaje redondo', 'Regreso programado', 'Entradas disponibles por separado'],
        en: ['Hotel pickup', 'Round trip', 'Scheduled return', 'Tickets available separately']
      },
      link: 'https://wa.me/p/25599329313081111/5219841536885'
    }
  ],
  tours: [
    {
      title: { es: 'Cobá · zona arqueológica', en: 'Cobá · Archaeological Site' },
      image: 'assets/tour-coba.jpg',
      description: { es: 'Día privado de historia y cultura maya desde la puerta de tu hotel.', en: 'A private day of Mayan history and culture from your hotel door.' },
      price: 'MX$2,500',
      priceNote: { es: 'Por persona · grupo mínimo de 2 · duración 6–8 h', en: 'Per person · minimum group of 2 · 6–8 h duration' },
      includes: {
        es: ['Transporte privado redondo', 'Entrada a Cobá y cenote', 'Visita a aldea maya', 'Agua, snacks y toallas'],
        en: ['Private round transportation', 'Cobá and cenote entrance', 'Mayan village visit', 'Water, snacks and towels']
      },
      link: 'https://wa.me/p/25256198664033016/5219841536885'
    },
    {
      title: { es: 'Chichén Itzá · day trip todo incluido', en: 'Chichén Itzá · All-Inclusive Day Trip' },
      image: 'assets/valladolid-yucatan.jpg',
      description: { es: 'Tour privado a Chichén Itzá, cenote y Valladolid, con tiempos flexibles para tu grupo.', en: 'Private tour to Chichén Itzá, cenote and Valladolid with flexible timing for your group.' },
      price: 'MX$4,356',
      priceNote: { es: 'Grupo privado mínimo de 2 pasajeros', en: 'Private group, minimum 2 passengers' },
      includes: {
        es: ['Transporte privado y seguro', 'Entradas y guía', 'Cenote con chaleco y locker', 'Buffet regional, snacks y agua'],
        en: ['Private insured transportation', 'Tickets and guide', 'Cenote with life vest and locker', 'Regional buffet, snacks and water']
      },
      link: 'https://wa.me/p/25889124917360612/5219841536885'
    }
  ]
};

const grids = {
  transfers: document.getElementById('transfer-grid'),
  experiences: document.getElementById('experience-grid'),
  tours: document.getElementById('tour-grid')
};

let currentLang = localStorage.getItem('malinkLang') || 'es';

function text(key) {
  return i18n[currentLang][key] || i18n.es[key] || key;
}

function localized(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value[currentLang] || value.es || '';
  return value || '';
}

function productCard(product, groupKey) {
  const title = localized(product.title);
  const price = localized(product.price);
  const note = localized(product.priceNote);
  const includes = localized(product.includes);
  return `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${title}" loading="lazy">
        <span class="status status-live">${text('status.live')}</span>
        <span class="product-group">${text(groupKey)}</span>
      </div>
      <div class="product-body">
        <h3>${title}</h3>
        <p class="product-description">${localized(product.description)}</p>
        <div class="product-price"><small>${text('product.priceLabel')}</small><strong>${price}</strong>${product.previousPrice ? `<del>${product.previousPrice}</del>` : ''}<span>${note} · ${text('product.vat')}</span></div>
        <div class="product-includes"><b>${text('product.includes')}</b><ul>${includes.map(item => `<li>${item}</li>`).join('')}</ul></div>
        <a class="product-link" href="${product.link}" target="_blank" rel="noopener noreferrer">${text('product.link')} <span>↗</span></a>
      </div>
    </article>`;
}

function moreCard(key) {
  return `
    <article class="product-card more-card">
      <div><span class="status status-live">${text('status.catalog')}</span><span class="more-icon">＋</span><h3>${text(`more.${key}`)}</h3><p>${text('more.text')}</p></div>
      <a class="product-link" href="${CONFIG.catalogUrl}" target="_blank" rel="noopener noreferrer">${text('more.button')} <span>↗</span></a>
    </article>`;
}

function renderCatalog() {
  const groupKeys = { transfers: 'group.transfer', experiences: 'group.experience', tours: 'group.tour' };
  Object.entries(catalog).forEach(([key, products]) => {
    if (!grids[key]) return;
    grids[key].innerHTML = products.map(product => productCard(product, groupKeys[key])).join('') + moreCard(key);
  });
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  if (document.querySelector('[data-i18n], [data-i18n-html]')) {
    document.title = currentLang === 'en' ? 'Malink Concierge | Riviera Maya Private Transfers & Tours' : 'Malink Concierge | Riviera Maya';
    document.querySelector('meta[name="description"]').setAttribute('content', currentLang === 'en'
      ? 'Private transfers, tours and local experiences in Playa del Carmen, Tulum and Riviera Maya with WhatsApp assistance.'
      : 'Traslados privados, tours y experiencias locales en Playa del Carmen, Tulum y la Riviera Maya con asistencia por WhatsApp.');
  }

  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = text(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = text(el.dataset.i18nHtml); });
  document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === currentLang));
  renderCatalog();
}

function whatsappUrl(message) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}

function valueOf(form, name) {
  const field = form.elements[name];
  return field ? String(field.value || '').trim() : '';
}

function formMessage(form) {
  const kind = form.dataset.formKind;
  if (kind === 'ally') {
    return currentLang === 'en'
      ? `Hi Malink Concierge, I would like to become a local partner.\nName: ${valueOf(form, 'name')}\nWhatsApp: ${valueOf(form, 'whatsapp')}\nBusiness: ${valueOf(form, 'place')}\nZone: ${valueOf(form, 'zone')}\nPartner type: ${valueOf(form, 'service')}\nMain segment: ${valueOf(form, 'segment')}\nServices to publish: ${valueOf(form, 'servicesList')}\nStarting price: ${valueOf(form, 'priceFrom')}\nCapacity: ${valueOf(form, 'capacity')}\nLanguages: ${valueOf(form, 'languages')}\nHours: ${valueOf(form, 'hours')}\nIncludes / not included: ${valueOf(form, 'includes')}\nPhotos: ${valueOf(form, 'photos')}\nOperational notes: ${valueOf(form, 'notes')}`
      : `Hola Malink Concierge, quiero solicitar informacion para ser aliado local.\nNombre: ${valueOf(form, 'name')}\nWhatsApp: ${valueOf(form, 'whatsapp')}\nNegocio: ${valueOf(form, 'place')}\nZona: ${valueOf(form, 'zone')}\nTipo de aliado: ${valueOf(form, 'service')}\nSegmento principal: ${valueOf(form, 'segment')}\nServicios a publicar: ${valueOf(form, 'servicesList')}\nPrecio desde: ${valueOf(form, 'priceFrom')}\nCapacidad: ${valueOf(form, 'capacity')}\nIdiomas: ${valueOf(form, 'languages')}\nHorario: ${valueOf(form, 'hours')}\nIncluye / no incluye: ${valueOf(form, 'includes')}\nFotos: ${valueOf(form, 'photos')}\nNotas operativas: ${valueOf(form, 'notes')}`;
  }
  return currentLang === 'en'
    ? `Hi Malink Concierge, I would like help with a service.\nName: ${valueOf(form, 'name')}\nWhatsApp: ${valueOf(form, 'whatsapp')}\nService: ${valueOf(form, 'service')}\nTentative date: ${valueOf(form, 'date')}\nPeople: ${valueOf(form, 'people')}\nMessage: ${valueOf(form, 'notes')}`
    : `Hola Malink Concierge, quiero ayuda con una solicitud.\nNombre: ${valueOf(form, 'name')}\nWhatsApp: ${valueOf(form, 'whatsapp')}\nServicio: ${valueOf(form, 'service')}\nFecha tentativa: ${valueOf(form, 'date')}\nPersonas: ${valueOf(form, 'people')}\nMensaje: ${valueOf(form, 'notes')}`;
}

const toast = document.getElementById('toast');
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__malinkToast);
  window.__malinkToast = setTimeout(() => toast.classList.remove('show'), 2800);
}

function partnerPayload(form) {
  const serviceText = valueOf(form, 'servicesList');
  const includesText = valueOf(form, 'includes');
  return {
    name: valueOf(form, 'place'),
    contact_name: valueOf(form, 'name'),
    phone: valueOf(form, 'whatsapp'),
    city: valueOf(form, 'zone'),
    location: valueOf(form, 'zone'),
    cat: valueOf(form, 'segment'),
    category: valueOf(form, 'segment'),
    ally_type: valueOf(form, 'service') || 'activity',
    level: '1',
    description: serviceText || valueOf(form, 'notes'),
    hours: valueOf(form, 'hours'),
    services: [{
      name: serviceText || valueOf(form, 'service'),
      price: valueOf(form, 'priceFrom'),
      capacity: valueOf(form, 'capacity')
    }],
    includes: includesText ? [includesText] : [],
    notes: [
      valueOf(form, 'notes'),
      valueOf(form, 'languages') ? `Idiomas: ${valueOf(form, 'languages')}` : '',
      valueOf(form, 'photos') ? `Fotos: ${valueOf(form, 'photos')}` : ''
    ].filter(Boolean).join('\n'),
    is_published: false,
    editorial_status: 'draft',
    status: 'pending'
  };
}

async function submitPartnerToSupabase(form) {
  const config = window.MALINK_CONFIG || {};
  if (!config.supabaseUrl || !config.supabaseAnonKey) return false;
  const response = await fetch(`${config.supabaseUrl}/rest/v1/allies`, {
    method: 'POST',
    headers: {
      apikey: config.supabaseAnonKey,
      Authorization: `Bearer ${config.supabaseAnonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: JSON.stringify(partnerPayload(form))
  });
  if (!response.ok) throw new Error('No se pudo guardar la solicitud de aliado');
  return true;
}

document.addEventListener('click', event => {
  const languageButton = event.target.closest('.lang-btn');
  if (languageButton) {
    currentLang = languageButton.dataset.lang;
    localStorage.setItem('malinkLang', currentLang);
    applyTranslations();
    showToast(currentLang === 'en' ? 'English version activated' : 'Versión en español activada');
    return;
  }

  const whatsappButton = event.target.closest('.js-whatsapp');
  if (whatsappButton) {
    event.preventDefault();
    const message = whatsappButton.dataset[`message${currentLang === 'en' ? 'En' : 'Es'}`] || whatsappButton.dataset.messageEs || 'Hola, quiero información sobre Malink Concierge.';
    window.open(whatsappUrl(message), '_blank', 'noopener');
    return;
  }

  const toastButton = event.target.closest('[data-toast]');
  if (toastButton) showToast(toastButton.dataset.toast);
});

document.addEventListener('submit', async event => {
  const form = event.target.closest('.js-whatsapp-form');
  if (!form) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  let toastMessage = currentLang === 'en' ? 'Opening WhatsApp request' : 'Abriendo solicitud en WhatsApp';
  if (form.dataset.formKind === 'ally') {
    try {
      await submitPartnerToSupabase(form);
      toastMessage = currentLang === 'en' ? 'Partner request saved and WhatsApp opened' : 'Solicitud guardada y WhatsApp abierto';
    } catch (error) {
      toastMessage = currentLang === 'en' ? 'WhatsApp opened; save pending' : 'WhatsApp abierto; guardado pendiente';
    }
  }
  window.open(whatsappUrl(formMessage(form)), '_blank', 'noopener');
  showToast(toastMessage);
});

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
}

document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', () => {
  if (item.open) document.querySelectorAll('details').forEach(other => { if (other !== item) other.open = false; });
}));

applyTranslations();
