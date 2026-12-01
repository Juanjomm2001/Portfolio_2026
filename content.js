// ============================================================
//  CONTENIDO DEL PORTFOLIO — edita SOLO este archivo.
//  Cada sección sale al pasar/pulsar un objeto de la room o su pestaña.
//
//  Sección:  { title, sub, items: [ ... ] }
//  Campos de un item (todos opcionales salvo t):
//    t        título                      url     convierte el título en enlace
//    org      empresa / institución       logo    'img/empresa.png' (junto a org)
//    when     fechas (chip)               where   lugar
//    m        línea pequeña extra         d       descripción corta
//    points   viñetas; lo anterior a ": " sale en negrita
//    tags     chips: 'texto' o { t:'Krakow', flag:'pl' }   (flags: dk, es, pl)
//    label    pequeño rótulo encima de los tags
//    stamp    bandera tipo sello ('dk', 'es', 'pl')
//    link     { t:'Live Platform', url:'https://...' }  botón
//    cols: 2  → las fotos van de dos en dos (más grandes)
//    photo    'img/foto.jpg' → foto instantánea (polaroid). photo: '' deja el marco vacío
//             photos: [{ src:'img/a.jpg', cap:'DTU' }, ...] para varias
//    img/imgs foto estilo carnet (ID) con cap: 'pie'
//    spotify  { t, sub, url } tarjeta visual de Spotify con ecualizador animado
//    groups   desplegables: [{ t:'Grupo', open:true, tags:[...] }]
//  Las imágenes van en la carpeta img/. Si el archivo no existe, se ve el marco vacío.
//  Para una sección nueva necesitas además un objeto en Spline y su nombre en NAMES (main.js).
// ============================================================

export const content = {
  // Pantalla de inicio (nada seleccionado)
  home: {
    title: 'Hola !',
    sub: 'Applied AI Engineer · Copenhagen',
    items: [
      {
        d: 'Hey, I am Juanjo and welcome to my room. Pull up a chair, have a look around and click on whatever catches your eye: that is where you will find out a bit more about me , Don´t be shy to explore!',
        img: 'img/juanjo_card.jpg', cap: 'Juanjo Martinez',
      },
      {
        d: 'Applied AI Engineer combining an MSc in Human-Centered AI (DTU) with a Biomedical Engineering foundation, focused on turning Generative AI and Agentic prototypes into reliable production software. Currently engineering enterprise-scale AI workflows that help R&D teams unlock decades of scientific knowledge to drive real-world biological innovation. Naturally proactive and collaborative, I thrive in multidisciplinary teams where I can pair solid engineering with a creative touch (like my room).',
      }],
  },

  // Pestaña Work → object_office_tv
  whiteboard: {
    title: 'Work',
    sub: 'Professional experience',
    items: [
      {
        t: 'AI Engineer (Part-time)',
        org: 'Krüger / Veolia Digital Team',
        logo: 'img/veolia.png',
        when: 'Dec 2024 – Present',
        where: 'Copenhagen, Denmark',
        points: [
          'Designed, evaluated, and deployed end-to-end Computer Vision and Generative AI pipelines for real-time process monitoring, intelligent automation, and industrial control.',
          'Architected production MLOps workflows governing automated data ingestion, model fine-tuning, containerized validation, and deployment within a multi-tenant cloud environment.',
        ],
      },
      {
        t: 'Technical Skills',
        groups: [
          {
            t: 'GenAI & Agentic Systems', open: true,
            tags: ['Retrieval-Augmented Generation (RAG)', 'Agentic AI (LangGraph, Function Calling / Tool Use, MCP)', 'Query Routing', 'Prompt Engineering', 'Structured Output Generation', 'Source-Grounded Synthesis', 'PyTorch', 'Hugging Face'],
          },
          {
            t: 'Cloud, Data & AI Platforms',
            tags: ['AWS S3', 'Azure AI Search', 'OpenAI-Compatible APIs', 'LiteLLM Gateway', 'Vector Databases (PGVector, Qdrant, ChromaDB, Supabase)', 'Metadata-Driven Retrieval', 'Large-Scale Document Processing', 'Docker'],
          },
          {
            t: 'LLMOps, Evaluation & Benchmarking',
            tags: ['Automated RAG Evaluation (RAGAS, Ground-Truth Benchmarking)', 'AI System Benchmarking', 'Error & Latency Analysis', 'Telemetry & Observability (LangSmith)'],
          },
          {
            t: 'Programming & Engineering',
            tags: ['Python', 'RESTful APIs (FastAPI)', 'SQL (PostgreSQL, SQLite)', 'JSON', 'Next.js', 'Git & GitHub'],
          },
        ],
      },
    ],
  },

  // Pestaña Projects → Proyectos
  computer: {
    title: 'Projects',
    sub: 'Advanced projects & production deployments',
    items: [
      {
        t: 'Enterprise-Scale Agentic RAG & Search Architecture (Applied MSc Thesis)',
        org: 'Novonesis & Technical University of Denmark (DTU)',
        logo: 'img/novonesis.png', // si el archivo no existe, no se muestra
        when: '2026 – Present',
        points: [
          'Adaptive Retrieval & Agentic Orchestration: Designing and deploying an enterprise-scale RAG and search system across 400,000+ heterogeneous records using AWS S3 and Azure AI Search, integrating dynamic query routing, specialized tool calling, and pre-generation evidence verification to eliminate hallucinations.',
          'Automated Evaluation & Benchmarking Pipeline: Built a multi-stage benchmarking harness combining reference-free frameworks with domain-expert ground truth to systematically evaluate routing accuracy, retrieval ranking, latency, and answer faithfulness.',
        ],
      },
      {
        t: 'Production Multi-Tenant AI Platform (Babieca Tech)',
        org: 'Babieca Tech · AI Engineer',
        // logo: 'img/babieca.png',
        when: '2025',
        link: { t: 'Live Platform', url: 'https://babieca-tech.com/' }, // pon aquí la URL
        points: [
          'Multi-Tenant SaaS & Agentic Automation Engine: Deployed a commercial multi-tenant AI platform orchestrating autonomous agents via dynamic tool calling, REST APIs, and MCP standards, automating mission-critical business operations and data workflows for active clients.',
          'Production MLOps & Observability: Built containerized backend microservices with automated ingestion pipelines, paired with a real-time Control Center for agent telemetry, latency budgets, and execution tracing.',
        ],
      },
    ],
  },

  // Pestaña Education → ESTUDIOS
  diploma: {
    title: 'Education',
    sub: 'Studies & international mobility',
    items: [
      {
        t: 'MSc in Human-Centered Artificial Intelligence',
        org: 'Technical University of Denmark (DTU)',
        when: '2024 – Present',
        where: 'Copenhagen, Denmark',
        stamp: 'dk',
        photos: [{ src: 'img/dtu_chavs_web.jpg', cap: 'DTU' }, { src: 'img/dtudad_web.jpg', cap: 'Copenhagen' }], // foto instantánea; si no existe se ve el marco
      },
      {
        t: 'BSc in Biomedical Engineering',
        org: 'University of Alicante, Spain',
        when: '2019 – 2023',
        where: 'Alicante, Spain',
        stamp: 'es',
      },
      {
        kicker: 'International Mobility',
        t: 'Krakow Tech',
        org: 'Krakow University of Technology, Poland',
        when: '2022',
        where: 'Krakow, Poland',
        stamp: 'pl',
        photos: [{ src: 'img/img_7110_web.jpg', cap: 'Krakow' }, { src: 'img/img_7111_web.jpg', cap: 'Winter in Poland' }, { src: 'img/img_7112_web.jpg', cap: '2022' }],
      },
      {
        kicker: 'Mobility',
        t: 'UPV Valencia',
        org: 'Universitat Politècnica de València, Spain',
        when: '2021',
        where: 'Valencia, Spain',
        stamp: 'es',
      },
    ],
  },

  // Pestaña Experiences → MAPA
  travel: {
    title: 'Experiences',
    sub: 'Beyond the CV',
    items: [
      {
        d: 'I love multiculturalism, and I am a big believer that new experiences and stepping out of your comfort zone always give you something back. These are some of the ones that shaped me.',
      },
      {
        kicker: 'Work & Travel',
        t: 'Wisconsin Dells, USA',
        stamp: 'us',
        org: 'Noah\'s Ark Waterpark',
        when: '2024',
        where: 'Wisconsin, USA',
        d: 'I spent a summer lifeguarding at the longest waterpark in the US. Part of the job was testing the rides first thing every morning. I have not set foot in an amusement park since, haha.',
        cols: 2,
        photos: [{ src: 'img/wisconsin1_web.jpg', cap: 'Wisconsin' }, { src: 'img/wisconsin2_web.jpg', cap: 'Noah\'s Ark' }, { src: 'img/chicago_web.jpg', cap: 'Chicago 2024' }, { src: 'img/brewers_web.jpg', cap: 'Milwaukee Brewers 2024' }],
      },
      {
        kicker: 'Life abroad',
        t: 'Denmark',
        stamp: 'dk',
        when: '2024 – Present',
        where: 'Copenhagen, Denmark',
        d: 'New people, new food, new traditions: if there is a plan, I am already in. Copenhagen turned me into a part-time Dane (still learning to love the rain).',
        cols: 2,
        photos: [{ src: 'img/nyhavn_web.jpg', cap: 'Nyhavn 2024' }, { src: 'img/buddy_web.jpg', cap: 'DTU Buddy' }, { src: 'img/canela_web.jpg', cap: '25th Danish cinnamon tradition' }, { src: 'img/cabin_web.jpg', cap: 'Buddy cabin trip 2026' }, { src: 'img/roskilde1_web.jpg', cap: 'Roskilde' }, { src: 'img/introweek_web.jpg', cap: 'DTU Intro Week 2026' }],
      },
    ],
  },
  // Pestaña Hobbies → VINILO REPRODUCTOR
  turntable: {
    title: 'Hobbies',
    sub: 'Off the keyboard',
    items: [
      {
        kicker: 'Music & dance',
        t: 'Music on, feet moving',
        d: 'I am a huge music lover, especially Latin music, and for me music and dancing go hand in hand. At home there is always good music playing, right now I am fully into salsa, and nothing beats a stadium         singing every word.',
        cols: 2,
        photos: [{ src: 'img/salsa.gif', cap: 'Salsa time' }, { src: 'img/badbunny_web.jpg', cap: 'Bad Bunny · Madrid, Jun 2026' }],
        spotify: {
          t: 'My salsa playlist',
          sub: 'The soundtrack for any afterwork. Press play and see who gets up first.',
          url: 'https://open.spotify.com/playlist/59R1CKk1arMCqub5w3cMLu?si=HM7MR_JvTMiUTytbTy-cUQ&utm_source=copy-link&pi=n-fyo9z3R5-vI',
        },
      },
      {
        kicker: 'Sports',
        t: 'Padel',
        d: 'I also love playing padel... but I am worse than bad. Still, I show up, I run for every ball and I laugh the whole match. Challenge me and win for free!',
        cols: 2,
        photos: [{ src: 'img/padel_web.jpg', cap: 'Padel crew' }, { src: 'img/padel.gif', cap: 'Pure technique' }],
      },
    ],
  },
  // Pestaña Contact → CONTACTO
  phone: {
    title: 'Contact',
    sub: "Let's talk",
    items: [
      { t: 'Email', url: 'mailto:juanjomm28@gmail.com', d: 'juanjomm28@gmail.com' },
      { t: 'Phone', d: '+45 91676674' },
      { t: 'LinkedIn', url: 'https://www.linkedin.com/in/juan-jos%C3%A9-mart%C3%ADnez-ma%C3%B1as/', d: 'Juan José Martínez Mañas' },
      { t: 'GitHub', url: 'https://github.com/Juanjomm2001', d: 'Juanjomm2001' },
      { t: 'Based in', d: 'Copenhagen, Denmark' },
    ],
  },

  mug: {
    title: 'Coffee',
    sub: 'Fuel',
    items: [{ t: 'Powered by coffee ☕', d: 'Cool to work with :)' }],
  },
};
