// Interactive case study visuals: plain HTML, CSS and inline SVG.

const sitePos = [
  [56, 52],
  [284, 52],
  [56, 188],
  [284, 188],
]
const siteNames = ['A', 'B', 'C', 'D']

const str = {
  net: {
    caption: { en: 'Schematic of a multi-site setup', id: 'Skema setup multi-lokasi' },
    hub: { en: 'Network', id: 'Jaringan' },
    note: { en: 'Network · devices · users', id: 'Jaringan · perangkat · pengguna' },
    site: { en: 'Site', id: 'Lokasi' },
  },
  ws: {
    caption: { en: 'Maintenance pass', id: 'Putaran perawatan' },
    active: { en: 'active', id: 'aktif' },
    queued: { en: 'Queued', id: 'Antre' },
    on: { en: 'Active', id: 'Aktif' },
    label: { en: '102 workstations, all active', id: '102 workstation, semuanya aktif' },
  },
  svc: {
    caption: { en: 'Service lines', id: 'Lini layanan' },
    modules: [
      {
        name: { en: 'PC specs and builds', id: 'Spesifikasi dan perakitan PC' },
        steps: {
          en: ['Needs', 'Parts list', 'Assembly', 'Handover'],
          id: ['Kebutuhan', 'Daftar komponen', 'Perakitan', 'Serah terima'],
        },
      },
      {
        name: { en: 'Diagnostics and repair', id: 'Diagnostik dan perbaikan' },
        steps: {
          en: ['Symptoms', 'Isolate', 'Repair or replace', 'Verify'],
          id: ['Gejala', 'Isolasi', 'Perbaiki atau ganti', 'Verifikasi'],
        },
      },
      {
        name: { en: 'LAN and Wi-Fi installation', id: 'Instalasi LAN dan Wi-Fi' },
        steps: {
          en: ['Survey', 'Cabling and access points', 'Configure', 'Test coverage'],
          id: ['Survei', 'Kabel dan access point', 'Konfigurasi', 'Uji jangkauan'],
        },
      },
      {
        name: { en: 'Website build and upkeep', id: 'Pembuatan dan pemeliharaan website' },
        steps: {
          en: ['Content', 'Build', 'Publish', 'Updates'],
          id: ['Konten', 'Pembuatan', 'Publikasi', 'Pembaruan'],
        },
      },
    ],
  },
}

function network(lang) {
  const s = str.net
  const links = sitePos.map(([x, y], i) => `<line class="net-link" data-i="${i}" x1="170" y1="120" x2="${x}" y2="${y}"/>`).join('')
  const nodes = sitePos
    .map(
      ([x, y], i) => `
    <g class="net-node" data-i="${i}" tabindex="0" aria-label="${s.site[lang]} ${siteNames[i]}">
      <circle r="24" cx="${x}" cy="${y}" fill="transparent"/>
      ${[-12, 0, 12].map((dx) => `<circle class="net-dot" r="2.5" cx="${x + dx}" cy="${y - 18}"/>`).join('')}
      <circle class="net-core" r="7" cx="${x}" cy="${y}"/>
      <text class="net-label" x="${x}" y="${y + 26}" text-anchor="middle">${s.site[lang]} ${siteNames[i]}</text>
    </g>`
    )
    .join('')
  const rows = siteNames
    .map(
      (n, i) => `
    <li><button type="button" class="net-row" data-i="${i}">
      <span>${s.site[lang]} ${n}</span>
      <span class="font-mono text-[12px] leading-4 text-muted">${s.note[lang]}</span>
    </button></li>`
    )
    .join('')
  return `
  <div data-net class="grid items-center gap-6 sm:grid-cols-[1fr_220px]">
    <figure>
      <svg viewBox="0 0 340 240" class="mx-auto h-auto w-full max-w-[340px]" role="group" aria-label="${s.caption[lang]}">
        ${links}
        <circle class="net-hub" cx="170" cy="120" r="12"/>
        <circle cx="170" cy="120" r="3.5" fill="var(--accent)"/>
        <text class="net-label" x="170" y="150" text-anchor="middle">${s.hub[lang]}</text>
        ${nodes}
      </svg>
      <figcaption class="mt-2 text-center font-mono text-[12px] leading-4 text-muted">${s.caption[lang]}</figcaption>
    </figure>
    <ul class="space-y-1">${rows}</ul>
  </div>`
}

function workstations(lang) {
  const s = str.ws
  const cells = Array.from({ length: 102 }, (_, i) => `<span class="ws" data-n="${i + 1}"></span>`).join('')
  return `
  <div data-ws data-idle="${s.caption[lang]}" data-on="${s.on[lang]}">
    <div class="mb-4 flex items-baseline justify-between gap-4 font-mono text-[12px] leading-4 text-muted">
      <p class="tnum"><span data-ws-count class="text-[16px] leading-none text-fg">0</span>/102 ${s.active[lang]}</p>
      <p data-ws-read class="tnum">${s.caption[lang]}</p>
    </div>
    <div class="ws-grid" role="img" aria-label="${s.label[lang]}">${cells}</div>
    <p class="mt-4 flex items-center gap-4 font-mono text-[12px] leading-4 text-muted">
      <span class="flex items-center gap-2"><span class="ws on size-3"></span>${s.on[lang]}</span>
      <span class="flex items-center gap-2"><span class="ws size-3"></span>${s.queued[lang]}</span>
    </p>
  </div>`
}

function services(lang) {
  const s = str.svc
  const tabs = s.modules
    .map(
      (m, i) => `
    <button type="button" role="tab" class="svc-tab" id="svc-tab-${i}" data-k="${i}" aria-selected="${i === 0}" aria-controls="svc-panel-${i}" tabindex="${i === 0 ? 0 : -1}">
      <span class="tnum font-mono text-[12px] leading-4 text-muted">${String(i + 1).padStart(2, '0')}</span>
      <span>${m.name[lang]}</span>
    </button>`
    )
    .join('')
  const panels = s.modules
    .map(
      (m, i) => `
    <div class="svc-panel" role="tabpanel" id="svc-panel-${i}" aria-labelledby="svc-tab-${i}" ${i === 0 ? '' : 'hidden'}>
      <p class="mb-4 text-[16px] font-medium leading-6">${m.name[lang]}</p>
      <ol class="grid grid-cols-2 gap-2 lg:grid-cols-4">
        ${m.steps[lang]
          .map(
            (x, j) => `
        <li class="svc-step rounded-lg bg-raised p-3" style="animation-delay:${j * 50}ms">
          <span class="tnum font-mono text-[12px] leading-4 text-muted">${String(j + 1).padStart(2, '0')}</span>
          <p class="mt-2 text-[14px] leading-5">${x}</p>
        </li>`
          )
          .join('')}
      </ol>
    </div>`
    )
    .join('')
  return `
  <div data-svc class="grid gap-4 sm:grid-cols-[240px_1fr] sm:gap-6">
    <div role="tablist" aria-label="${s.caption[lang]}" class="space-y-1">${tabs}</div>
    <div>${panels}</div>
  </div>`
}

export function visual(kind, lang) {
  if (kind === 'network') return network(lang)
  if (kind === 'workstations') return workstations(lang)
  return services(lang)
}

let observers = []

export function bindVisuals(animate) {
  observers.forEach((o) => o.disconnect())
  observers = []

  // Network diagram: hover or focus a node or a row to light up its link
  document.querySelectorAll('[data-net]').forEach((box) => {
    const set = (i) => box.querySelectorAll('[data-i]').forEach((el) => el.classList.toggle('on', el.dataset.i === i))
    const pick = (e) => {
      const el = e.target.closest?.('[data-i]')
      if (el) set(el.dataset.i)
    }
    box.addEventListener('mouseover', pick)
    box.addEventListener('focusin', pick)
    box.addEventListener('mouseleave', () => set(null))
    box.addEventListener('focusout', () => set(null))
  })

  // Workstation grid: cells switch on in a sweep when the card scrolls into view
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelectorAll('[data-ws]').forEach((box) => {
    const cells = [...box.querySelectorAll('.ws-grid .ws')]
    const count = box.querySelector('[data-ws-count]')
    const read = box.querySelector('[data-ws-read]')
    const done = () => {
      cells.forEach((c) => c.classList.add('on'))
      count.textContent = String(cells.length)
    }
    box.addEventListener('mouseover', (e) => {
      const c = e.target.closest?.('.ws-grid .ws')
      if (c) read.textContent = `WS-${c.dataset.n.padStart(3, '0')} · ${box.dataset.on}`
    })
    box.addEventListener('mouseleave', () => (read.textContent = box.dataset.idle))
    if (!animate || reduce) return done()
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        obs.disconnect()
        const start = performance.now()
        const total = cells.length * 14
        cells.forEach((c, i) => setTimeout(() => c.classList.add('on'), i * 14))
        const step = (now) => {
          const p = Math.min(1, (now - start) / total)
          count.textContent = String(Math.round(p * cells.length))
          if (p < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      },
      { threshold: 0.4 }
    )
    obs.observe(box)
    observers.push(obs)
  })

  // Service modules: tabs by hover, focus or click
  document.querySelectorAll('[data-svc]').forEach((box) => {
    const tabs = [...box.querySelectorAll('.svc-tab')]
    const panels = [...box.querySelectorAll('.svc-panel')]
    const select = (k, focus) => {
      tabs.forEach((t, i) => {
        t.setAttribute('aria-selected', String(i === k))
        t.tabIndex = i === k ? 0 : -1
      })
      panels.forEach((p, i) => (p.hidden = i !== k))
      if (focus) tabs[k].focus()
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i))
      t.addEventListener('mouseenter', () => select(i))
      t.addEventListener('focus', () => select(i))
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault()
          select((i + 1) % tabs.length, true)
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault()
          select((i - 1 + tabs.length) % tabs.length, true)
        }
      })
    })
  })
}
