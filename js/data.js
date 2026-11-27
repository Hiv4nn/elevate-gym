/* ==========================================================================
   Elevate Lab® — Datos oficiales verificados (@elevatelab.pa)
   Penonomé, Coclé, Panamá
   ========================================================================== */

(function (global) {
  'use strict';

  const STUDIO = {
    name: 'Elevate Lab®',
    shortName: 'Elevate Lab',
    handle: '@elevatelab.pa',
    instagramUrl: 'https://www.instagram.com/elevatelab.pa/',
    taglines: [
      '#Elevateyourself',
      'Entrena. Recupérate. Eleva.',
      'Más que un entrenamiento, una transformación.'
    ],
    location: 'Vía Sonadora, Penonomé, Coclé, Panamá',
    locationShort: 'Vía Sonadora, Penonomé',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Via+Sonadora+Penonome+Cocle+Panama',
    whatsappDisplay: '+507 6017-5964',
    whatsappNumber: '50760175964',
    eventPhoneDisplay: '+507 6242-1112',
    eventWhatsappNumber: '50762421112',
    timeZone: 'America/Panama',
    hours: {
      weekdays: 'Lunes a Viernes · 5:00 a.m. – 8:00 p.m.',
      saturday: 'Sábados · 6:00 a.m. – 12:00 p.m.',
      sunday: 'Domingos · Cerrado',
      compact: [
        { label: 'Lunes – Viernes', value: '5:00 a.m. – 8:00 p.m.' },
        { label: 'Sábado', value: '6:00 a.m. – 12:00 p.m.' },
        { label: 'Domingo', value: 'Cerrado' }
      ]
    }
  };

  const SPACES = [
    {
      id: 'functional-gym',
      badge: 'Entrenamiento Libre & Fuerza',
      title: 'Functional Gym',
      subtitle: 'Fuerza, potencia y acondicionamiento a tu ritmo',
      description:
        'Área abierta equipada con racks de fuerza, mancuernas, kettlebells, balones medicinales y máquinas cardiovasculares como escaladoras (stair climbers) para que entrenes según tu objetivo y horario.',
      image: 'assets/images/functional-gym.jpg',
      imageAlt:
        'Área de Functional Gym en Elevate Lab con racks negros, pesas y equipamiento cardiovascular en blanco y negro',
      highlights: [
        'L–V 5:00 a.m. – 8:00 p.m. · S 6:00 a.m. – 12:00 p.m.',
        'Racks, peso libre y máquinas cardio',
        'Pases diarios ($5), semanales ($25), mensuales ($45) y 3 meses ($160)'
      ],
      ctaLabel: 'Ver planes Functional Gym',
      ctaFilter: 'functional-gym'
    },
    {
      id: 'sweat-room',
      badge: 'Estudio Grupal Boutique',
      title: 'Elevate Sweat Room',
      subtitle: 'Sesiones guiadas de movimiento consciente y alta energía',
      description:
        'Nuestro studio de clases grupales con cupos cuidados y coaches especializados. Combina Sculpt, Pilates Mat, Yoga Flow, Box & Burn e Hipopresivos en un ambiente inmersivo.',
      image: 'assets/images/sweat-room.jpg',
      imageAlt:
        'Elevate Sweat Room con colchonetas alineadas, accesorios y luz arquitectónica serena',
      highlights: [
        'Mat y accesorios incluidos en todas las clases',
        'Paquetes de 4, 8, 12 clases o clase individual (vigencia 30 días)',
        'Reserva directa por WhatsApp o Instagram DM'
      ],
      ctaLabel: 'Explorar horario semanal',
      ctaTarget: '#horario'
    }
  ];

  const DISCIPLINES = [
    {
      id: 'functional',
      name: 'Functional Strength',
      space: 'Functional Gym',
      intensity: 4,
      intensityLabel: 'Alta · Adaptable',
      duration: 'A tu ritmo',
      coach: 'Acceso libre',
      focus: 'Fuerza, hipertrofia y resistencia',
      description:
        'Entrenamiento de fuerza funcional en piso abierto con peso libre, racks y cardio para construir base muscular y rendimiento.',
      filterableInSchedule: false
    },
    {
      id: 'sculpt',
      name: 'Sculpt',
      space: 'Elevate Sweat Room',
      intensity: 4,
      intensityLabel: 'Media-Alta',
      duration: '50 min',
      coach: 'Andrea',
      focus: 'Tonificación integral & resistencia muscular',
      description:
        'Sesiones dinámicas enfocadas en esculpir y fortalecer todo el cuerpo combinando control, ritmo y accesorios del studio.',
      filterableInSchedule: true
    },
    {
      id: 'pilates-mat',
      name: 'Pilates Mat',
      space: 'Elevate Sweat Room',
      intensity: 3,
      intensityLabel: 'Media · Precisión',
      duration: '50 min',
      coach: 'Ximena Fabiani',
      focus: 'Core, alineación y control postural',
      description:
        'Trabajo consciente sobre colchoneta para fortalecer el centro, mejorar la estabilidad lumbar y estilizar el movimiento.',
      filterableInSchedule: true
    },
    {
      id: 'yoga-flow',
      name: 'Yoga Flow',
      space: 'Elevate Sweat Room',
      intensity: 2,
      intensityLabel: 'Suave-Media',
      duration: '55 min',
      coach: 'Ximena Fabiani',
      focus: 'Movilidad, respiración y recuperación',
      description:
        'Transiciones fluidas guiadas por la respiración para liberar tensión, ampliar rangos articulares y reconectar cuerpo y mente.',
      filterableInSchedule: true
    },
    {
      id: 'box-burn',
      name: 'Box & Burn',
      space: 'Elevate Sweat Room',
      intensity: 5,
      intensityLabel: 'Alta · Metabólica',
      duration: '50 min',
      coach: 'Julio',
      focus: 'Cardio explosivo, boxeo y quema calórica',
      description:
        'Combinaciones de boxeo y acondicionamiento físico de alta energía para descargar estrés y llevar tu capacidad cardiovascular al máximo.',
      filterableInSchedule: true
    },
    {
      id: 'hipopresivos',
      name: 'Hipopresivos',
      space: 'Elevate Sweat Room',
      intensity: 2,
      intensityLabel: 'Técnica · Postural',
      duration: '45 min',
      coach: 'Virginia',
      focus: 'Faja abdominal profunda y suelo pélvico',
      description:
        'Técnica respiratoria y postural de baja presión intraabdominal ideal para fortalecer el core profundo, mejorar la postura y cuidar el suelo pélvico.',
      filterableInSchedule: true
    }
  ];

  const SCHEDULE_DAYS = [
    { code: 'L', full: 'Lunes', dayIndex: 1 },
    { code: 'MA', full: 'Martes', dayIndex: 2 },
    { code: 'MIÉ', full: 'Miércoles', dayIndex: 3 },
    { code: 'JUE', full: 'Jueves', dayIndex: 4 },
    { code: 'VIE', full: 'Viernes', dayIndex: 5 },
    { code: 'SÁB', full: 'Sábado', dayIndex: 6 }
  ];

  const SCHEDULE_SLOTS = [
    { time24: '06:00', timeLabel: '6:00 am', period: 'AM' },
    { time24: '07:00', timeLabel: '7:00 am', period: 'AM' },
    { time24: '08:00', timeLabel: '8:00 am', period: 'AM' },
    { time24: '09:00', timeLabel: '9:00 am', period: 'AM' },
    { time24: '16:00', timeLabel: '4:00 pm', period: 'PM' },
    { time24: '17:00', timeLabel: '5:00 pm', period: 'PM' },
    { time24: '18:00', timeLabel: '6:00 pm', period: 'PM' }
  ];

  const SCHEDULE_CLASSES = [
    {
      id: 'l-0700-hipopresivos',
      dayCode: 'L',
      dayName: 'Lunes',
      dayIndex: 1,
      time24: '07:00',
      timeLabel: '7:00 a.m.',
      period: 'AM',
      discipline: 'Hipopresivos',
      disciplineId: 'hipopresivos',
      coach: 'Virginia',
      coachId: 'virginia',
      durationMin: 45
    },
    {
      id: 'l-1800-sculpt',
      dayCode: 'L',
      dayName: 'Lunes',
      dayIndex: 1,
      time24: '18:00',
      timeLabel: '6:00 p.m.',
      period: 'PM',
      discipline: 'Sculpt',
      disciplineId: 'sculpt',
      coach: 'Andrea',
      coachId: 'andrea',
      durationMin: 50
    },
    {
      id: 'ma-0700-pilates',
      dayCode: 'MA',
      dayName: 'Martes',
      dayIndex: 2,
      time24: '07:00',
      timeLabel: '7:00 a.m.',
      period: 'AM',
      discipline: 'Pilates Mat',
      disciplineId: 'pilates-mat',
      coach: 'Ximena',
      coachId: 'ximena',
      durationMin: 50
    },
    {
      id: 'ma-1800-box',
      dayCode: 'MA',
      dayName: 'Martes',
      dayIndex: 2,
      time24: '18:00',
      timeLabel: '6:00 p.m.',
      period: 'PM',
      discipline: 'Box & Burn',
      disciplineId: 'box-burn',
      coach: 'Julio',
      coachId: 'julio',
      durationMin: 50
    },
    {
      id: 'mie-0600-sculpt',
      dayCode: 'MIÉ',
      dayName: 'Miércoles',
      dayIndex: 3,
      time24: '06:00',
      timeLabel: '6:00 a.m.',
      period: 'AM',
      discipline: 'Sculpt',
      disciplineId: 'sculpt',
      coach: 'Andrea',
      coachId: 'andrea',
      durationMin: 50
    },
    {
      id: 'mie-1700-yoga',
      dayCode: 'MIÉ',
      dayName: 'Miércoles',
      dayIndex: 3,
      time24: '17:00',
      timeLabel: '5:00 p.m.',
      period: 'PM',
      discipline: 'Yoga Flow',
      disciplineId: 'yoga-flow',
      coach: 'Ximena',
      coachId: 'ximena',
      durationMin: 55
    },
    {
      id: 'jue-0800-sculpt',
      dayCode: 'JUE',
      dayName: 'Jueves',
      dayIndex: 4,
      time24: '08:00',
      timeLabel: '8:00 a.m.',
      period: 'AM',
      discipline: 'Sculpt',
      disciplineId: 'sculpt',
      coach: 'Andrea',
      coachId: 'andrea',
      durationMin: 50
    },
    {
      id: 'jue-1800-box',
      dayCode: 'JUE',
      dayName: 'Jueves',
      dayIndex: 4,
      time24: '18:00',
      timeLabel: '6:00 p.m.',
      period: 'PM',
      discipline: 'Box & Burn',
      disciplineId: 'box-burn',
      coach: 'Julio',
      coachId: 'julio',
      durationMin: 50
    },
    {
      id: 'vie-0800-pilates',
      dayCode: 'VIE',
      dayName: 'Viernes',
      dayIndex: 5,
      time24: '08:00',
      timeLabel: '8:00 a.m.',
      period: 'AM',
      discipline: 'Pilates Mat',
      disciplineId: 'pilates-mat',
      coach: 'Ximena',
      coachId: 'ximena',
      durationMin: 50
    },
    {
      id: 'vie-1600-sculpt',
      dayCode: 'VIE',
      dayName: 'Viernes',
      dayIndex: 5,
      time24: '16:00',
      timeLabel: '4:00 p.m.',
      period: 'PM',
      discipline: 'Sculpt',
      disciplineId: 'sculpt',
      coach: 'Andrea',
      coachId: 'andrea',
      durationMin: 50
    },
    {
      id: 'sab-0900-sculpt',
      dayCode: 'SÁB',
      dayName: 'Sábado',
      dayIndex: 6,
      time24: '09:00',
      timeLabel: '9:00 a.m.',
      period: 'AM',
      discipline: 'Sculpt',
      disciplineId: 'sculpt',
      coach: 'Andrea',
      coachId: 'andrea',
      durationMin: 50
    }
  ];

  const PLANS = [
    {
      categoryId: 'functional-gym',
      verticalTitle: 'FUNCTIONAL GYM',
      subtitle: 'Acceso libre al área de fuerza, racks, mancuernas y cardio.',
      footnote: 'Horario Functional Gym: L–V 5:00 a.m. – 8:00 p.m. · S 6:00 a.m. – 12:00 p.m.',
      items: [
        {
          id: 'lifestyle-pass',
          name: 'LIFESTYLE PASS',
          price: 160,
          period: '3 meses',
          badge: 'Compromiso 3 meses',
          description:
            'Ideal para quienes buscan mantenerse activos y hacer del movimiento parte de su estilo de vida. Disfruta de 3 meses en nuestro functional gym.'
        },
        {
          id: 'monthly-routine',
          name: 'MONTHLY ROUTINE',
          price: 45,
          period: '1 mes',
          badge: 'Más flexible',
          description:
            '¡Un mes para transformar tu rutina! Ideal para quienes buscan ganar fuerza, mejorar su condición física y mantenerse activos.'
        },
        {
          id: 'weekly-reset',
          name: 'WEEKLY RESET',
          price: 25,
          period: '1 semana',
          badge: null,
          description:
            'Ideal para quienes buscan salir de la rutina, activar su cuerpo y recargar energías. Regálate una semana para moverte, sentirte bien y reconectar contigo.'
        },
        {
          id: 'daily-pass',
          name: 'DAILY PASS',
          price: 5,
          period: '1 día',
          badge: null,
          description:
            'Disfruta un día de movimiento, energía y entrenamiento a tu ritmo en nuestro functional gym.'
        }
      ]
    },
    {
      categoryId: 'sweat-room',
      verticalTitle: 'ELEVATE SWEAT ROOM',
      subtitle: 'Clases grupales guiadas. Incluye mat y accesorios.',
      footnote:
        'Todos los paquetes incluyen clases a elección entre: Yoga Flow, Mat Pilates, Sculpt, Box & Burn e Hipopresivos. Incluye mat y accesorios. Válido por 30 días.',
      items: [
        {
          id: 'pack-12',
          name: '12 CLASS PACK',
          price: 110,
          period: '3 veces / semana · 30 días',
          badge: 'Ahorras $34 vs. suelta',
          description:
            'Para quienes buscan constancia, disciplina y resultados. Ideal para establecer una rutina de entrenamiento de 3 veces por semana.'
        },
        {
          id: 'pack-8',
          name: '8 CLASS PACK',
          price: 70,
          period: '2 veces / semana · 30 días',
          badge: 'Mejor valor por clase ($8.75)',
          description:
            'Perfecto para mantenerte activa, fortalecer tu cuerpo y crear un hábito de entrenamiento de 2 veces por semana.'
        },
        {
          id: 'pack-4',
          name: '4 CLASS PACK',
          price: 40,
          period: '1 vez / semana · 30 días',
          badge: null,
          description:
            'Ideal para comenzar, retomar tu actividad física o complementar tu rutina con una clase semanal.'
        },
        {
          id: 'single-class',
          name: 'SINGLE CLASS',
          price: 12,
          period: '1 clase individual',
          badge: null,
          description:
            'Perfecta para quienes desean conocer nuestras disciplinas, probar una clase diferente y descubrir cuál se adapta a sus gustos y objetivos.'
        }
      ]
    },
    {
      categoryId: 'all-access',
      verticalTitle: 'ELEVATE ALL ACCESS',
      subtitle: 'Fuerza en Functional Gym + Clases en Sweat Room.',
      footnote:
        'Todos los paquetes incluyen clases a elección entre: Yoga Flow, Mat Pilates, Sculpt, Box & Burn e Hipopresivos. Incluye mat y accesorios. Válido por 30 días.',
      items: [
        {
          id: 'elevate-pro',
          name: 'ELEVATE PRO',
          price: 100,
          period: 'Fuerza + 8 clases · 30 días',
          badge: 'Más popular · Ahorras $15',
          featured: true,
          description:
            '¡Lo mejor de dos mundos en un solo plan! Ideal para quienes buscan elevar su rutina combinando fuerza con 8 clases grupales a elección.'
        },
        {
          id: 'elevate-plus',
          name: 'ELEVATE PLUS',
          price: 75,
          period: 'Fuerza + 4 clases · 30 días',
          badge: 'Ahorras $10 vs. separado',
          description:
            '¡Lo mejor de dos mundos en un solo plan! Ideal para quienes buscan elevar su rutina combinando fuerza con 4 clases grupales a elección.'
        }
      ]
    }
  ];

  const COACHES = [
    {
      id: 'andrea',
      name: 'Andrea',
      initials: 'AN',
      role: 'Sculpt Coach',
      specialties: ['Sculpt'],
      bio: 'Guía sesiones de Sculpt de cuerpo completo enfocadas en técnica, control muscular y constancia semanal en mañanas, tardes y sábados.',
      handle: '@elevatelab.pa'
    },
    {
      id: 'ximena',
      name: 'Ximena Fabiani',
      initials: 'XF',
      role: 'Pilates Mat & Yoga Flow',
      specialties: ['Pilates Mat', 'Yoga Flow'],
      bio: 'Instructora enfocada en alineación, respiración y movilidad consciente. También lidera experiencias especiales de comunidad como Bloom & Balance.',
      handle: '@cocleyoga',
      instagramUrl: 'https://www.instagram.com/cocleyoga/'
    },
    {
      id: 'virginia',
      name: 'Virginia',
      initials: 'VI',
      role: 'Hipopresivos Coach',
      specialties: ['Hipopresivos'],
      bio: 'Especialista en trabajo respiratorio y postural de baja presión para fortalecer la faja abdominal profunda, mejorar la postura y cuidar el suelo pélvico.',
      handle: null
    },
    {
      id: 'julio',
      name: 'Julio',
      initials: 'JU',
      role: 'Box & Burn Coach',
      specialties: ['Box & Burn'],
      bio: 'Dirige las sesiones nocturnas de Box & Burn combinando técnica de golpeo, ritmo cardiovascular y acondicionamiento metabólico.',
      handle: null
    }
  ];

  const EVENTS = {
    featured: {
      id: 'bloom-and-balance',
      title: 'Bloom & Balance',
      collab: '@somosflordebarrio × @elevatelab.pa',
      tagline: 'Celebra el Día de las Madres con una mañana de bienestar, flores y mimosas.',
      date: '5 de diciembre 2026',
      time: '9:00 a.m. – 11:00 a.m.',
      location: 'Elevate Sweat Room · Vía Sonadora, Penonomé',
      price: 30,
      details: [
        'Clase de Pilates Mat por Ximena Fabiani (@cocleyoga)',
        'Bloom Experience floral por Flor de Barrio (@somosflordebarrio)',
        'Brindis con mimosas en un espacio para conectar, florecer y consentirte'
      ],
      note: 'Cupos limitados · Reservas al +507 6017-5964 o +507 6242-1112',
      image: 'assets/images/bloom-event.jpg',
      imageAlt:
        'Detalle editorial de Pilates Mat, margaritas blancas, amapolas vino tinto y mimosa sobre piedra crema'
    },
    wellnessDiaries: {
      title: 'Wellness Diaries · Pop-Ups Comunitarios',
      description:
        'Creemos en el bienestar que se comparte fuera de la rutina diaria. Organizamos mañanas especiales que unen movimiento consciente, café de especialidad y marcas locales en Penonomé.',
      partners: [
        { name: 'Flor de Barrio', handle: '@somosflordebarrio', role: 'Arte floral & experiencias' },
        { name: 'Tostanos Coffee & Bakery', handle: '@tostanoscoffee', role: 'Café & pastelería artesanal' },
        { name: 'Coclé Yoga', handle: '@cocleyoga', role: 'Pilates Mat & Yoga Flow' },
        { name: 'The Vitamin Shoppe PA', handle: '@vitaminshoppepanama', role: 'Aliado Wellness Pop-Up' },
        { name: 'Orgánica Store', handle: '@organicastorepa', role: 'Aliado Wellness Pop-Up' },
        { name: 'CRZ Yoga PTY', handle: '@crzyogapty', role: 'Indumentaria & comunidad' }
      ]
    }
  };

  const FAQS = [
    {
      q: '¿Qué necesito llevar a una clase en Elevate Sweat Room?',
      a: 'Solo tu botella de agua, toalla personal y ropa cómoda. Todos los paquetes y clases individuales del Sweat Room incluyen mat y accesorios (bloques, ligas o pesas ligeras).'
    },
    {
      q: '¿Cómo reservo mi cupo en una clase o evento especial?',
      a: 'Puedes usar el botón de reserva en cualquier horario o plan de esta página: generaremos tu mensaje listo para enviarlo directo a nuestro WhatsApp oficial (+507 6017-5964) o escribirnos por DM a @elevatelab.pa.'
    },
    {
      q: '¿Cuál es la vigencia de los paquetes de Sweat Room y All Access?',
      a: 'Tanto los paquetes de Elevate Sweat Room (4, 8 y 12 Class Pack) como los planes combinados Elevate Plus y Elevate Pro tienen una vigencia de 30 días calendario a partir de tu activación.'
    },
    {
      q: '¿Qué diferencia hay entre Functional Gym y Elevate Sweat Room?',
      a: 'Functional Gym es nuestro piso abierto de fuerza y cardio para entrenar a tu ritmo (L–V 5:00 a.m.–8:00 p.m., S 6:00 a.m.–12:00 p.m.). Elevate Sweat Room es el studio de clases grupales con horario fijo y coach (Sculpt, Pilates Mat, Yoga Flow, Box & Burn e Hipopresivos). Con Elevate All Access combinas ambos.'
    },
    {
      q: '¿Puedo combinar distintas disciplinas dentro de un mismo Class Pack?',
      a: 'Sí. En todos los paquetes de Elevate Sweat Room y Elevate All Access puedes elegir libremente entre Yoga Flow, Pilates Mat, Sculpt, Box & Burn e Hipopresivos según tu disponibilidad semanal.'
    },
    {
      q: '¿Dónde está ubicado Elevate Lab® y en qué horario abren?',
      a: 'Estamos en Vía Sonadora, Penonomé, Coclé, Panamá. Abrimos de lunes a viernes de 5:00 a.m. a 8:00 p.m. y los sábados de 6:00 a.m. a 12:00 p.m. (domingos cerrado).'
    }
  ];

  global.ElevateData = {
    studio: STUDIO,
    spaces: SPACES,
    disciplines: DISCIPLINES,
    scheduleDays: SCHEDULE_DAYS,
    scheduleSlots: SCHEDULE_SLOTS,
    scheduleClasses: SCHEDULE_CLASSES,
    plans: PLANS,
    coaches: COACHES,
    events: EVENTS,
    faqs: FAQS
  };
})(window);
