// Interactive case study visuals: plain HTML, CSS and inline SVG.

// Node positions: 0 core, 1 office, 2 fiber, 3 wireless
const tierPos = [
  [170, 72],
  [64, 140],
  [170, 140],
  [276, 140],
]

const str = {
  net: {
    caption: { en: 'Hybrid fiber (HTB) & PtP wireless topology', id: 'Topologi hybrid fiber (HTB) & wireless PtP' },
    tiers: [
      {
        short: { en: 'Core & WAN', id: 'Core & WAN' },
        name: { en: 'Core & WAN', id: 'Core & WAN' },
        detail: {
          en: 'MikroTik Core · WAN Radio · 4 Segmented Subnets',
          id: 'MikroTik Core · Radio WAN · 4 Segmen Jaringan',
        },
      },
      {
        short: { en: 'Office', id: 'Kantor' },
        name: { en: 'Office & Server', id: 'Kantor & Server' },
        detail: {
          en: 'Office Switch · Local Server · PCs & POP Uplink',
          id: 'Switch Kantor · Server Lokal · PC & Uplink POP',
        },
      },
      {
        short: { en: 'Fiber HTB', id: 'Fiber HTB' },
        name: { en: 'Fiber Optic (HTB)', id: 'Fiber Optic (HTB)' },
        detail: {
          en: 'HTB Links · Operational Units 1–4',
          id: 'Jalur Fiber HTB · Unit Operasional 1–4',
        },
      },
      {
        short: { en: 'Wireless', id: 'Wireless' },
        name: { en: 'Wireless & Edge', id: 'Wireless & Edge' },
        detail: {
          en: 'PtP Radio · Remote Units, Warehouse & Logistics, Attendance',
          id: 'Radio PtP · Unit Jarak Jauh, Gudang & Logistik, Absensi',
        },
      },
    ],
  },
  ws: {
    caption: { en: 'Maintenance pass', id: 'Putaran perawatan' },
    active: { en: 'active', id: 'aktif' },
    queued: { en: 'Queued', id: 'Antre' },
    on: { en: 'Active', id: 'Aktif' },
    label: { en: '102 workstations, all active', id: '102 workstation, semuanya aktif' },
  },
  sys: {
    caption: { en: 'IT & systems workflow', id: 'Alur kerja IT & sistem' },
    modules: [
      {
        name: { en: 'Device provisioning', id: 'Penyiapan perangkat' },
        steps: {
          en: ['Hardware spec', 'OS & tools setup', 'Security baseline', 'User handover'],
          id: ['Spesifikasi unit', 'Instalasi OS & kerja', 'Standar keamanan', 'Serah terima'],
        },
      },
      {
        name: { en: 'LAN & Wi-Fi', id: 'Jaringan LAN & Wi-Fi' },
        steps: {
          en: ['Switch & AP setup', 'SSID & access', 'Signal check', 'Uptime logs'],
          id: ['Switch & AP', 'SSID & akses', 'Uji sinyal', 'Pantau koneksi'],
        },
      },
      {
        name: { en: 'Internal helpdesk', id: 'Helpdesk internal' },
        steps: {
          en: ['Issue report', 'Diagnostics', 'Repair or swap', 'Resolution log'],
          id: ['Laporan kendala', 'Diagnostik', 'Perbaiki atau ganti', 'Catat solusi'],
        },
      },
      {
        name: { en: 'Web & documentation', id: 'Web & dokumentasi' },
        steps: {
          en: ['Content updates', 'Routine checks', 'SOP & runbooks', 'Asset inventory'],
          id: ['Pembaruan konten', 'Cek rutin', 'SOP & panduan', 'Inventaris aset'],
        },
      },
    ],
  },
}

function network(lang) {
  const s = str.net
  const kinds = ['wireless', '', 'fiber', 'wireless']
  const links = [
    `<line class="net-link net-wireless" data-i="0" x1="170" y1="72" x2="170" y2="26"/>`,
    ...[1, 2, 3].map((i) => {
      const [x, y] = tierPos[i]
      return `<line class="net-link ${kinds[i] ? 'net-' + kinds[i] : ''}" data-i="${i}" x1="170" y1="72" x2="${x}" y2="${y}"/>`
    }),
  ].join('')
  const nodes = tierPos
    .map(([x, y], i) => {
      const label =
        i === 0
          ? `<text class="net-label" x="${x + 16}" y="${y - 10}">${s.tiers[i].short[lang]}</text>`
          : `<text class="net-label" x="${x}" y="${y + 28}" text-anchor="middle">${s.tiers[i].short[lang]}</text>`
      const dots =
        i === 0 ? '' : [-12, 0, 12].map((dx) => `<circle class="net-dot" r="2.5" cx="${x + dx}" cy="${y + 44}"/>`).join('')
      return `
    <g class="net-node" data-i="${i}" tabindex="0" aria-label="${s.tiers[i].name[lang]}">
      <circle r="26" cx="${x}" cy="${y}" fill="transparent"/>
      <circle class="net-core" r="${i === 0 ? 9 : 7}" cx="${x}" cy="${y}"/>
      ${label}${dots}
    </g>`
    })
    .join('')
  const rows = s.tiers
    .map(
      (tier, i) => `
    <li><button type="button" class="net-row" data-i="${i}">
      <span class="font-medium">${tier.name[lang]}</span>
      <span class="font-sans text-[13px] leading-[1.55] text-muted">${tier.detail[lang]}</span>
    </button></li>`
    )
    .join('')
  return `
  <div data-net class="grid items-center gap-6 sm:grid-cols-[1fr_272px]">
    <figure>
      <svg viewBox="0 0 340 204" class="mx-auto h-auto w-full max-w-[340px]" role="group" aria-label="${s.caption[lang]}">
        ${links}
        <text class="net-label" x="170" y="14" text-anchor="middle">WAN</text>
        ${nodes}
      </svg>
      <figcaption class="mt-2 text-center font-sans text-[13px] leading-[1.5] text-muted">${s.caption[lang]}</figcaption>
    </figure>
    <ul class="space-y-1">${rows}</ul>
  </div>`
}

function workstations(lang) {
  const s = str.ws
  const cells = Array.from({ length: 102 }, (_, i) => `<span class="ws" data-n="${i + 1}"></span>`).join('')
  return `
  <div data-ws data-idle="${s.caption[lang]}" data-on="${s.on[lang]}">
    <div class="mb-4 flex items-baseline justify-between gap-4 text-[13px] leading-5 text-muted">
      <p class="tnum font-mono"><span data-ws-count class="text-[16px] font-medium leading-none text-fg">0</span>/102 <span class="font-sans">${s.active[lang]}</span></p>
      <p data-ws-read class="tnum font-mono text-[12px]">${s.caption[lang]}</p>
    </div>
    <div class="ws-grid" role="img" aria-label="${s.label[lang]}">${cells}</div>
    <p class="mt-4 flex items-center gap-4 font-sans text-[13px] leading-5 text-muted">
      <span class="flex items-center gap-2"><span class="ws on size-3"></span>${s.on[lang]}</span>
      <span class="flex items-center gap-2"><span class="ws size-3"></span>${s.queued[lang]}</span>
    </p>
  </div>`
}

function systems(lang) {
  const s = str.sys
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
      <p class="mb-4 text-[16px] font-semibold leading-6">${m.name[lang]}</p>
      <ol class="grid grid-cols-2 gap-2 lg:grid-cols-4">
        ${m.steps[lang]
          .map(
            (x, j) => `
        <li class="svc-step rounded-lg bg-raised p-3" style="animation-delay:${j * 50}ms">
          <span class="tnum font-mono text-[12px] leading-4 text-muted">${String(j + 1).padStart(2, '0')}</span>
          <p class="mt-2 text-[14px] leading-[1.55]">${x}</p>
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
  return systems(lang)
}

let observers = []

export function bindVisuals(animate) {
  observers.forEach((o) => o.disconnect())
  observers = []

  // Network diagram: default Core node lit, hover or focus switches active tier
  document.querySelectorAll('[data-net]').forEach((box) => {
    const set = (i) => box.querySelectorAll('[data-i]').forEach((el) => el.classList.toggle('on', el.dataset.i === i))
    const pick = (e) => {
      const el = e.target.closest?.('[data-i]')
      if (el) set(el.dataset.i)
    }
    set('0')
    box.addEventListener('mouseover', pick)
    box.addEventListener('focusin', pick)
    box.addEventListener('mouseleave', () => set('0'))
    box.addEventListener('focusout', (e) => {
      if (!box.contains(e.relatedTarget)) set('0')
    })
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
