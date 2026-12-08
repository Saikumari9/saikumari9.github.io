import { initBackgroundMesh } from './bg-mesh.js';
import { initSystems3D } from './systems-3d.js';
import { initStackSphere } from './stack-sphere-3d.js';
import { createPageFlipBook } from './page-flip.js';
import { initScrollPortal } from './scroll-portal.js';

const CONSOLE_DEMOS = {
  'scraper-api': {
    label: 'FLASK REST + BEAUTIFULSOUP / REGEX PIPELINE',
    status: '200 OK · 29ms · 4 Consumers',
    input: `# Anonymized Python/Flask extraction handler
@app.route("/api/v1/business-records", methods=["GET"])
def get_business_records():
    raw_html = fetch_source(query_params)
    soup = BeautifulSoup(raw_html, "html.parser")

    records = []
    for card in soup.select(".listing-entry"):
        phone = PHONE_REGEX.search(card.get_text())
        records.append({
            "name": clean_text(card.select_one(".title")),
            "address": clean_text(card.select_one(".addr")),
            "phone": phone.group(0) if phone else None,
        })
    return jsonify({"status": "ok", "count": len(records), "data": records})`,
    output: `{
  "status": "ok",
  "deployed_on": "GCP",
  "consumers_served": ["ui_tool_1", "ui_tool_2", "ui_tool_3", "ui_tool_4"],
  "count": 2,
  "data": [
    {
      "name": "Example Enterprise Services",
      "address": "Financial District, Hyderabad",
      "phone": "+91-40-XXXX-XXXX"
    },
    {
      "name": "Sample Cloud Logistics",
      "address": "HITEC City, Hyderabad",
      "phone": "+91-40-XXXX-XXXX"
    }
  ]
}`,
  },
  'video-api': {
    label: 'EXTENSION -> FLASK -> DISTRIBUTED OBJECT STORAGE (K8S-EQ / BORG)',
    status: '202 ACCEPTED · 42ms · CLUSTER OK',
    input: `# Anonymized recording workflow & storage handler
@app.route("/api/v1/recordings/chunk", methods=["POST"])
def ingest_recording_chunk():
    session_id = request.headers.get("X-Session-Id")
    user_ctx = service_auth_api.verify_session(session_id)

    storage_uri = object_storage.write_chunk(
        stream=request.stream,
        session_id=session_id,
        owner=user_ctx.actor,
    )
    anomaly_monitor.record_metric("chunk_ingest_ok", session_id)
    return jsonify({"accepted": True, "storage_tier": "distributed_object"}), 202`,
    output: `{
  "accepted": true,
  "orchestration": "Borg (Kubernetes-equivalent cluster)",
  "storage_tier": "CNS / Colossus (GCS / S3-equivalent)",
  "service_auth": "session_verified",
  "analytics_dashboard": "metric_dispatched",
  "escalations": 0
}`,
  },
  'release-ops': {
    label: 'RELEASE GATE · PIPER (GIT-EQ) + BUGANIZER (JIRA-EQ)',
    status: 'PASS · Ticket Verified',
    input: `#!/usr/bin/env bash
# Pre-release verification before Piper (Git-eq) CL submission
set -euo pipefail

echo ">> Running Flask API & parser test suite..."
pytest tests/api_contracts/ -q

echo ">> Scanning production logs for 5xx / anomaly spikes..."
grep -E "ERROR|CRITICAL|ANOMALY" /var/log/backend/prod.log | tail -n 5 || true

echo ">> Verifying Chrome Web Store extension API health..."
curl -sSf http://localhost:8080/healthz`,
    output: `>> Running Flask API & parser test suite...
24 passed in 1.84s

>> Scanning production logs for 5xx / anomaly spikes...
0 unhandled exceptions · anomaly threshold within baseline

>> Verifying Chrome Web Store extension API health...
{"status":"healthy","services":["flask_api","object_storage","scraper_api"]}
>> Ready for Piper (Git-eq) submit & Buganizer (Jira-eq) ticket closure.`,
  },
};

const WORK_ITEMS = [
  {
    id: 'video-recording',
    category: 'production',
    badge: 'Production · K8s-eq (Borg)',
    scope: 'Cognizant · Google Client Team',
    title: 'Video Recording Tool',
    flow: 'Chrome Extension → Python / Flask → Distributed Object Storage (CNS) → Cluster (Borg)',
    summary:
      'Involved from project inception—built and maintained the Python/Flask backend supporting extension recording workflows, distributed large-video storage (S3/GCS-equivalent), analytics dashboards, and anomaly detection.',
    tags: ['Python', 'Flask', 'Borg (K8s-eq)', 'CNS (Object Storage)', 'Buganizer (Jira-eq)', 'Anomaly Detection'],
    bullets: [
      'Contributed to backend engineering from the earliest stage of the project through live rollout.',
      'Developed and maintained Python/Flask REST endpoints and authenticated service integrations.',
      'Integrated distributed object storage (CNS/Colossus — GCS/S3-equivalent) for large-scale video artifacts.',
      'Enhanced monitoring analytics dashboards, implemented anomaly detection, and resolved live issues via log triage.',
      'Contributed to launching an internal Chrome Web Store tool with zero escalations or post-launch issues.',
    ],
    note: 'Confidential Google client project (NDA) — internal names, private links, and source code are omitted.',
  },
  {
    id: 'web-scraping',
    category: 'production',
    badge: 'Production · GCP',
    scope: 'Cognizant · Google Client Team',
    title: 'Web Scraping Tool',
    flow: 'BeautifulSoup + Regex → Flask REST APIs → ~4 Downstream Frontend Tools → GCP',
    summary:
      'Assumed zero-downtime backend ownership from a prior developer—maintaining BeautifulSoup and Regex extraction pipelines and versioned REST APIs serving ~4 internal frontend tools on GCP.',
    tags: ['Python', 'Flask', 'REST APIs', 'BeautifulSoup', 'Regex', 'GCP', 'Piper (Git-eq)'],
    bullets: [
      'Took over end-to-end backend ownership with zero service disruption.',
      'Extracted and normalized business names, addresses, phone numbers, and related entities using BeautifulSoup and Regex.',
      'Maintained REST API contracts consumed by approximately four downstream frontend applications.',
      'Coordinated directly with frontend owners on schema updates, bug fixes, and production release checks.',
    ],
    note: 'Confidential Google client project (NDA) — internal names, private links, and source code are omitted.',
  },
  {
    id: 'hospital-system',
    category: 'internship',
    badge: '61-Day Internship',
    scope: 'Cognizant Training Project',
    title: 'Hospital Management Appointment System',
    flow: 'Angular Frontend → Java Spring Boot REST APIs → MySQL Database',
    summary:
      'Full-stack training application built during the 61-day Cognizant internship covering patient registration, appointment booking, billing, and staff workflows.',
    tags: ['Java', 'Spring Boot', 'Angular', 'MySQL', 'SQL Optimization'],
    bullets: [
      'Designed normalized MySQL relational schemas and optimised SQL queries.',
      'Implemented and tested RESTful APIs in Java Spring Boot connected to an Angular UI.',
      'Covered patient registration, appointment scheduling, billing, and staff management flows.',
    ],
    note: 'Internal Cognizant training project — no public repository linked.',
  },
  {
    id: 'audio-classification',
    category: 'academic',
    badge: 'Hackathon · Rank 26',
    scope: 'MachineHack Week 13',
    title: 'Audio Samples Classification',
    flow: 'Guitar & Piano Audio → Librosa MFCC → LR / RF / CNN / RNN Models',
    summary:
      'Machine learning pipeline classifying guitar and piano audio samples by chord type using MFCC features and cross-validated model comparison.',
    tags: ['Python', 'Librosa', 'TensorFlow', 'Scikit-learn', 'MFCC', 'CNN / RNN'],
    bullets: [
      'Extracted MFCC acoustic features from audio files using Librosa.',
      'Compared Logistic Regression, Random Forest, and CNN/RNN models with cross-validation.',
      'Placed Rank 26 in the MachineHack Week 13 challenge.',
    ],
    note: 'Student / hackathon project — kept separate from professional production work.',
  },
  {
    id: 'weather-prediction',
    category: 'academic',
    badge: 'ML · Student Work',
    scope: 'Undergraduate Project',
    title: 'Weather Prediction',
    flow: 'Historical Weather Data → Preprocessing → Supervised ML Model',
    summary:
      'Student project exploring end-to-end weather prediction workflows using data preparation and foundational machine learning concepts.',
    tags: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    bullets: [
      'Cleaned weather datasets and built baseline supervised prediction pipelines.',
    ],
    note: 'Academic / learning project.',
  },
  {
    id: 'qr-generator',
    category: 'academic',
    badge: 'Python Utility',
    scope: 'Undergraduate Project',
    title: 'QR Code Generator',
    flow: 'Input Data → Python Encoder → Exportable QR Image',
    summary:
      'Python utility built to encode URLs and structured text inputs into scannable QR codes.',
    tags: ['Python', 'Scripting', 'Automation'],
    bullets: [
      'Generates clean QR code images from user-provided data.',
    ],
    note: 'Academic / learning project.',
  },
  {
    id: 'stock-analysis',
    category: 'academic',
    badge: 'Data Analysis',
    scope: 'Undergraduate Project',
    title: 'Stock Analysis',
    flow: 'Market Time-Series → Trend Calculations → Exploratory Analysis',
    summary:
      'Data analysis project exploring stock price trends and quantitative indicators during student data-science practice.',
    tags: ['Python', 'Pandas', 'NumPy', 'Data Analysis'],
    bullets: [
      'Analyzed historical price movements and moving-average trends in Python.',
    ],
    note: 'Academic / learning project.',
  },
  {
    id: 'ds-ml-basics',
    category: 'academic',
    badge: 'Coursework · ML',
    scope: 'B.Tech CSE (2021–2025)',
    title: 'Data Science Tools & ML Basics',
    flow: 'Study Notebooks → Ecosystem Exploration → Core ML Algorithms',
    summary:
      'Undergraduate coursework and practice notebooks covering data science tools and foundational machine-learning techniques.',
    tags: ['Python', 'Pandas', 'Scikit-learn', 'TensorFlow'],
    bullets: [
      'Hands-on notebooks developed while building ML fundamentals during B.Tech CSE.',
    ],
    note: 'Academic / learning repository.',
  },
];

const DOMAINS = [
  {
    cat: 'lang',
    code: '01 · LANGUAGES',
    title: 'Core Programming',
    items: 'Python · SQL · Java · Object-Oriented Programming',
  },
  {
    cat: 'backend',
    code: '02 · BACKEND & APIS',
    title: 'Services & Extraction',
    items: 'Flask · REST APIs · Internal API Integration · BeautifulSoup · Regex',
  },
  {
    cat: 'infra',
    code: '03 · INFRA & CLOUD (DAILY PROD)',
    title: 'Orchestration & Storage',
    items: 'GCP · Container Orchestration (Borg — Kubernetes-eq.) · Distributed Object Storage (CNS/Colossus — S3/GCS-eq.) · Chrome Extensions',
  },
  {
    cat: 'ops',
    code: '04 · VCS, BUG TRACKING & OPS',
    title: 'Workflow & Reliability',
    items: 'Piper (Git-eq VCS) · Buganizer (Jira-eq Bug Tracking) · Cider (Cloud IDE) · Linux · Shell · Log Triage',
  },
  {
    cat: 'data',
    code: '05 · DATA & FULL-STACK',
    title: 'Databases & UI Basics',
    items: 'MySQL · Relational Schema Design · SQL Optimization · Spring Boot · Angular (Basic)',
  },
  {
    cat: 'ai',
    code: '06 · AI, PROMPTING & ML',
    title: 'AI, Prompting & ML',
    items: 'Generative AI · Prompt Engineering · AI Agents · LLM Extensions · TensorFlow · Scikit-learn · Pandas · Librosa',
  },
];

/* 1. Dynamic Experience Calculation */
function updateExperience() {
  const start = new Date(2025, 6, 24);
  const now = new Date();
  const years = Math.max(0.1, (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  const el = document.getElementById('exp-years-val');
  if (el) el.textContent = `${years.toFixed(1)}+`;
  const fy = document.getElementById('footer-year');
  if (fy) fy.textContent = String(now.getFullYear());
}

/* 2. 3D Parallax Half-Portrait Controller */
function initPortrait3D() {
  const scene = document.getElementById('portrait-3d-scene');
  const card = document.getElementById('portrait-3d-card');
  if (!scene || !card) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const badges = scene.querySelectorAll('.float-badge');

  scene.addEventListener('pointermove', (e) => {
    const rect = scene.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    const rotY = nx * 11;
    const rotX = -ny * 9;
    card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    card.style.setProperty('--sheen-x', `${(nx * 0.5 + 0.5) * 100}%`);
    card.style.setProperty('--sheen-y', `${(ny * 0.5 + 0.5) * 100}%`);

    badges.forEach((b, idx) => {
      const depth = 44 + idx * 8;
      b.style.transform = `translate3d(${nx * 10}px, ${ny * 8}px, ${depth}px)`;
    });
  });

  scene.addEventListener('pointerleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    badges.forEach((b, idx) => {
      const depth = 44 + idx * 8;
      b.style.transform = `translate3d(0, 0, ${depth}px)`;
    });
  });
}

/* 3. Terminal Log Renderer for 3D Systems */
function createLogWriter(container) {
  return function writeLogs(lines) {
    if (!container) return;
    container.innerHTML = lines
      .map((line) => {
        const cls = line.includes('[WARN]') || line.includes('[ALERT]')
          ? 'is-warn'
          : line.includes('PASS') || line.includes('FIX') || line.includes('SYNC')
          ? 'is-ok'
          : '';
        return `<div class="log-line ${cls}">${line}</div>`;
      })
      .join('');
  };
}

/* 4. Interactive API Console */
function initApiConsole() {
  const tabs = document.querySelectorAll('.console-tab');
  const reqLabel = document.getElementById('console-req-label');
  const statusChip = document.getElementById('console-status-chip');
  const inputPre = document.getElementById('console-input-code');
  const outputPre = document.getElementById('console-output-code');
  const runBtn = document.getElementById('run-sim-btn');

  let current = 'scraper-api';

  function renderTab(key, animate = false) {
    current = key;
    const demo = CONSOLE_DEMOS[key];
    if (!demo) return;
    reqLabel.textContent = demo.label;
    inputPre.textContent = demo.input;

    if (animate) {
      statusChip.textContent = 'Running...';
      outputPre.textContent = '// Executing simulated handler...';
      setTimeout(() => {
        statusChip.textContent = demo.status;
        outputPre.textContent = demo.output;
      }, 240);
    } else {
      statusChip.textContent = demo.status;
      outputPre.textContent = demo.output;
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderTab(btn.dataset.tab, false);
    });
  });

  runBtn?.addEventListener('click', () => renderTab(current, true));
  renderTab('scraper-api', false);
}

/* 5. Modal Controller & Work Grid */
function createModal() {
  const backdrop = document.getElementById('detail-modal');
  const tag = document.getElementById('modal-tag');
  const heading = document.getElementById('modal-heading');
  const content = document.getElementById('modal-content');
  const closeBtn = document.getElementById('modal-close');

  const close = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };
  const open = ({ eyebrow, title, html }) => {
    tag.textContent = eyebrow;
    heading.textContent = title;
    content.innerHTML = html;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) close();
  });

  return { open, close };
}

function initWorkGrid(modal) {
  const bookWrap = document.getElementById('work-book');
  const grid = document.getElementById('work-grid');
  const filters = document.querySelectorAll('.work-filter');
  const search = document.getElementById('work-search');
  let activeCat = 'all';
  let query = '';
  let activeBook = null;

  function openProjectModal(item) {
    if (!item) return;
    modal.open({
      eyebrow: `${item.badge} · ${item.scope}`,
      title: item.title,
      html: `
        <div class="work-flow">${item.flow}</div>
        <p>${item.summary}</p>
        <div>
          <span class="section-tag">ENGINEERING CONTRIBUTIONS</span>
          <ul>${item.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        </div>
        <div class="tag-row">${item.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
        <p style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-muted);">${item.note}</p>
      `,
    });
  }

  function render() {
    const list = WORK_ITEMS.filter((item) => {
      const catOk = activeCat === 'all' || item.category === activeCat;
      const hay = `${item.title} ${item.summary} ${item.flow} ${item.tags.join(' ')} ${item.scope}`.toLowerCase();
      return catOk && (!query || hay.includes(query));
    });

    activeBook?.destroy();
    activeBook = createPageFlipBook({
      container: bookWrap,
      items: list,
      onOpenDetail: openProjectModal,
      onResetFilters: () => {
        activeCat = 'all';
        query = '';
        if (search) search.value = '';
        filters.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
        render();
      },
    });

    // Keep print-ready flat cards updated for Save PDF
    if (grid) {
      grid.innerHTML = list
        .map(
          (item) => `
        <article class="work-card ${item.category === 'production' ? 'is-prod' : ''}">
          <div class="work-top">
            <span class="${item.category === 'production' ? 'chip-emerald' : 'chip-cyan'}">${item.badge}</span>
            <span class="chip-slate">${item.scope}</span>
          </div>
          <h3>${item.title}</h3>
          <div class="work-flow">${item.flow}</div>
          <p>${item.summary}</p>
          <div class="tag-row">
            ${item.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
        </article>`
        )
        .join('');
    }
  }

  filters.forEach((f) => {
    f.addEventListener('click', () => {
      filters.forEach((b) => b.classList.remove('is-active'));
      f.classList.add('is-active');
      activeCat = f.dataset.filter;
      render();
    });
  });

  search?.addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    render();
  });

  render();
}

/* 6. Domain Matrix + 3D Sphere Sync */
function initDomainMatrix(sphere) {
  const grid = document.getElementById('domain-grid');
  if (!grid) return;

  grid.innerHTML = DOMAINS.map(
    (d) => `
    <article class="domain-card" data-cat="${d.cat}" tabindex="0">
      <span>${d.code}</span>
      <h3>${d.title}</h3>
      <p>${d.items}</p>
    </article>`
  ).join('');

  const cards = grid.querySelectorAll('.domain-card');
  cards.forEach((c) => {
    const activate = () => {
      cards.forEach((x) => x.classList.remove('is-active'));
      c.classList.add('is-active');
      sphere?.highlightCategory(c.dataset.cat);
    };
    c.addEventListener('mouseenter', activate);
    c.addEventListener('click', activate);
    c.addEventListener('focus', activate);
  });

  grid.addEventListener('mouseleave', () => {
    cards.forEach((x) => x.classList.remove('is-active'));
    sphere?.highlightCategory('all');
  });
}

/* 7. Navigation, Copy & Contact */
function initNavigationAndContact() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  menuBtn?.addEventListener('click', () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? '×' : '☰';
  });
  mobileMenu?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
    });
  });

  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = document.querySelectorAll('main > section[id]');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => obs.observe(s));
  }

  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  copyBtn?.addEventListener('click', () => {
    const email = 'saikumaripilli10@gmail.com';
    navigator.clipboard?.writeText(email).then(
      () => (copyStatus.textContent = 'Copied saikumaripilli10@gmail.com to clipboard.'),
      () => (copyStatus.textContent = 'Email: saikumaripilli10@gmail.com')
    );
  });

  const form = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const subject = document.getElementById('c-subject').value.trim();
    const body = document.getElementById('c-body').value.trim();
    formFeedback.textContent = 'Opening email client...';
    window.location.href = `mailto:saikumaripilli10@gmail.com?subject=${encodeURIComponent(
      `[${name}] ${subject}`
    )}&body=${encodeURIComponent(body)}`;
  });
}

/* Boot */
updateExperience();
initPortrait3D();
initApiConsole();
const modal = createModal();
initWorkGrid(modal);
initNavigationAndContact();

document.getElementById('print-btn')?.addEventListener('click', () => window.print());

initBackgroundMesh(document.getElementById('bg-mesh-canvas'));

initScrollPortal({
  trackEl: document.getElementById('exp-portal-track'),
  stickyEl: document.getElementById('exp-portal-sticky'),
  viewportEl: document.getElementById('exp-portal-viewport'),
  navEl: document.getElementById('portal-nav'),
  progressFillEl: document.getElementById('portal-progress-fill'),
  counterEl: document.getElementById('portal-counter'),
});

const logWriter = createLogWriter(document.getElementById('sys-log-output'));
const sys3d = initSystems3D({
  canvas: document.getElementById('systems-3d-canvas'),
  onLog: logWriter,
});
sys3d?.setSystem('video');

document.querySelectorAll('.sys-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.sys-tab').forEach((t) => {
      t.classList.remove('is-active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    sys3d?.setSystem(tab.dataset.sys);
  });
});

document.querySelectorAll('.layer-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.layer-pill').forEach((p) => p.classList.remove('is-active'));
    pill.classList.add('is-active');
    sys3d?.setLayer(pill.dataset.layer);
  });
});

const orbitBtn = document.getElementById('sys-orbit-btn');
let isOrbit = true;
orbitBtn?.addEventListener('click', () => {
  isOrbit = !isOrbit;
  orbitBtn.classList.toggle('is-active', isOrbit);
  sys3d?.setAutoOrbit(isOrbit);
});

document.getElementById('sys-reset-btn')?.addEventListener('click', () => sys3d?.resetCamera());
document.getElementById('sim-burst-btn')?.addEventListener('click', () => sys3d?.triggerBurst());
document.getElementById('sim-anomaly-btn')?.addEventListener('click', () => sys3d?.triggerAnomaly());

const stackSphere = initStackSphere({
  canvas: document.getElementById('stack-sphere-canvas'),
});
initDomainMatrix(stackSphere);
