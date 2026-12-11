import './style.css'
import { profile, ui, cases, skills, experience, education, certs, nowBuilding, services, faq } from './content.js'
import { visual, bindVisuals } from './visuals.js'
import { initFluid } from './fluid.js'

const root = document.documentElement
let lang = root.lang === 'id' ? 'id' : 'en'
let firstRender = true
let currentSection = ''
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

const t = (o) => o[lang]
const MONTHS_ID = { Aug: 'Agu', Oct: 'Okt', May: 'Mei', Dec: 'Des' }
const localizeMonths = (s) => (lang === 'id' ? s.replace(/\b(Aug|Oct|May|Dec)\b/g, (m) => MONTHS_ID[m]) : s)

const icon = (paths, cls = '') =>
  `<svg class="shrink-0 ${cls}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

const I = {
  copy: icon('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  check: icon('<path d="M20 6 9 17l-5-5"/>'),
  download: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
  moon: icon('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  close: icon('<path d="M18 6 6 18M6 6l12 12"/>'),
  out: icon('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>', 'arrow-out'),
  down: icon('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>', 'arrow-down'),
  chevron: icon('<path d="m6 9 6 6 6-6"/>', 'faq-chevron-ic'),
  pin: icon('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  linkedin: icon('<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>'),
  message: icon('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  expand: icon('<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>'),
  prev: icon('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
  next: icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  enterArrow: icon('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 'intro-enter-ic'),
}

const navItems = ['services', 'work', 'experience', 'certs', 'skills', 'contact']

const sectionHead = (id, title, extra = '') => `
  <div class="reveal mb-8 flex items-baseline justify-between gap-4 sm:mb-10">
    <h2 id="${id}-title" class="text-[28px] font-semibold leading-[1.18] sm:text-[34px]">${title}</h2>
    ${extra}
  </div>`

const count = (n) => `<span data-scramble class="tnum font-mono text-[12px] leading-4 text-muted">${String(n).padStart(2, '0')}</span>`

function header() {
  const theme = root.dataset.theme
  return `
  <header class="site-header sticky top-0 z-30 border-b border-line">
    <div class="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-4 sm:h-[68px] sm:px-8">
      <a href="#top" class="brand-link inline-flex min-w-0 items-center rounded-lg px-2 py-1.5 -ml-2 transition-colors hover:bg-raised">
        <span id="header-brand-lockup" class="inline-flex min-w-0 items-center gap-2.5">
          <span class="status-dot size-2 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
          <span class="brand-name truncate text-[15px] leading-none sm:text-[16px]">${profile.name}</span>
        </span>
      </a>
      <nav class="nav-rail hidden lg:inline-flex" aria-label="Primary">
        ${navItems.map((k) => `<a class="nav-pill" data-nav="${k}" href="#${k}" ${currentSection === k ? 'aria-current="true"' : ''}>${t(ui.nav[k])}</a>`).join('')}
      </nav>
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button id="lang-btn" class="lang-switch" type="button" lang="${lang === 'en' ? 'id' : 'en'}" aria-label="${t(ui.lang)}" title="${t(ui.lang)}">
          <span class="lang-seg ${lang === 'en' ? 'is-on' : ''}">EN</span>
          <span class="lang-seg ${lang === 'id' ? 'is-on' : ''}">ID</span>
        </button>
        <button id="theme-btn" class="ctrl-btn" type="button" aria-label="${t(ui.theme)}" title="${t(ui.theme)}">${theme === 'dark' ? I.sun : I.moon}</button>
        <a class="ctrl-cv" href="${profile.cv}" download title="${t(ui.downloadCv)}">${I.download}<span>${t(ui.cv)}</span></a>
      </div>
    </div>
    <nav class="nav-strip mx-auto flex max-w-[1120px] items-center gap-1.5 overflow-x-auto border-t border-line px-4 py-2 sm:px-8 lg:hidden" aria-label="Mobile Primary">
      ${navItems.map((k) => `<a class="nav-pill nav-pill-sm shrink-0" data-nav="${k}" href="#${k}" ${currentSection === k ? 'aria-current="true"' : ''}>${t(ui.nav[k])}</a>`).join('')}
    </nav>
  </header>`
}

function hero() {
  const hs = (n, cls = '') => (firstRender ? `class="hero-step ${cls}" style="--hs:${n}"` : `class="${cls}"`)
  return `
  <section id="top" class="mx-auto max-w-[1120px] px-6 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:pt-20">
    <div class="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div>
        <p ${hs(0, 'mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[14px] font-medium leading-[1.65] text-fg2')}>
          <span class="flex items-center gap-2"><span class="status-dot size-2 shrink-0 rounded-full bg-accent"></span>${t(ui.status)}</span>
        </p>
        <h1 ${hs(1, 'max-w-[22ch] text-[clamp(2rem,3.8vw,3.05rem)] font-semibold leading-[1.12]')}>${t(ui.h1)}</h1>
        <p ${hs(2, 'mt-6 max-w-[38rem] text-[16px] leading-[1.65] text-fg2 sm:text-[18px]')}>${t(ui.sub)}</p>
        <div ${hs(3, 'mt-8 flex flex-wrap gap-3')}>
          <button id="copy-btn" data-copy class="btn btn-primary" type="button">
            <span class="copy-ic">${I.copy}</span>
            <span class="copy-label">${t(ui.copyEmail)}</span>
            <span class="keycap hidden sm:inline-flex" aria-hidden="true">C</span>
          </button>
          <a class="btn btn-secondary" href="${profile.cv}" download>
            ${I.download}${t(ui.downloadCv)}
            <span class="keycap hidden text-muted sm:inline-flex" aria-hidden="true">R</span>
          </a>
          <a class="btn btn-accent" href="#services">
            <span>${t(ui.servicesJump)}</span>${I.down}
          </a>
        </div>
        <p id="copy-status" class="sr-only" aria-live="polite"></p>
        <p ${hs(4, 'mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 font-sans text-[14px] leading-[1.65] text-muted')}>
          <span class="inline-flex items-center gap-1.5">${I.pin}<span>${t(ui.place)}</span></span><span aria-hidden="true">·</span>
          <span><span id="clock" class="tnum font-mono text-[13px] text-fg2">--:--:--</span> <span class="text-[13px]">${t(ui.clock)}</span></span><span aria-hidden="true">·</span>
          <a class="inline-flex items-center gap-1.5 text-fg2 transition-colors hover:text-fg" href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">${I.linkedin}<span>${t(ui.linkedin)}</span>${I.out}</a>
        </p>
      </div>

      <aside ${hs(2, 'spot rounded-2xl border border-line bg-card p-6')} aria-label="${t(ui.overview)}">
        <p class="mb-4 font-sans text-[13px] font-medium text-muted">${t(ui.overview)}</p>
        <dl class="divide-y divide-line">
          ${ui.scope
            .map(
              (item, i) => `
          <div ${hs(i + 3, `py-4 ${i === 0 ? 'pt-0' : ''}`)}>
            <dt class="text-[15px] font-semibold leading-6 text-fg">${t(item.title)}</dt>
            <dd class="mt-1 text-[14px] leading-[1.6] text-fg2">${t(item.detail)}</dd>
          </div>`
            )
            .join('')}
        </dl>
        <div ${hs(6, 'border-t border-line pt-4')}>
          <p class="mb-3 font-sans text-[13px] font-medium text-muted">${t(ui.env)}</p>
          <ul class="flex flex-wrap gap-2">
            ${ui.envTags.map((x) => `<li class="rounded-md bg-raised px-2.5 py-1 font-sans text-[13px] font-medium leading-4 text-fg2">${x}</li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>
  </section>`
}

function work() {
  return `
  <section id="work" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="work-title">
    ${sectionHead('work', t(ui.work.title), count(cases.length))}
    <div class="space-y-16 sm:space-y-20">
      ${cases
        .map(
          (c, i) => `
      <article class="reveal grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div class="flex flex-col">
          <p class="flex items-center gap-2 text-[13px] text-muted"><span data-scramble class="tnum font-mono">${String(i + 1).padStart(2, '0')}</span><span aria-hidden="true">·</span><span>${t(c.period)}</span></p>
          <h3 class="case-title mt-3 text-[22px] font-semibold leading-[1.25] sm:text-[24px]">${t(c.title)}</h3>
          ${c.org ? `<p class="mt-1 text-[14px] leading-[1.55] text-muted">${c.org}</p>` : ''}
          <p class="mt-4 text-[15px] leading-[1.65] text-fg2">${t(c.summary)}</p>
          ${
            c.site
              ? `<a class="site-pill mt-5 self-start" href="${c.site.href}" target="_blank" rel="noopener noreferrer" aria-label="${t(c.site.aria)}"><span class="status-dot size-2 shrink-0 rounded-full bg-accent" aria-hidden="true"></span><span>${c.site.label}</span>${I.out}</a>`
              : ''
          }
          <div class="mt-6 border-t border-line pt-4 lg:mt-auto">
            <p data-scramble class="tnum font-mono text-[30px] font-medium leading-none text-accent-text">${c.metric.value}</p>
            <p class="mt-2 text-[14px] leading-[1.55] text-fg2">${t(c.metric.label)}</p>
          </div>
        </div>
        <div class="spot overflow-hidden rounded-2xl border border-line bg-card">
          <div class="p-5 sm:p-6">${visual(c.visual, lang)}</div>
          ${
            c.photo
              ? `
          <div class="px-5 pb-5 sm:px-6 sm:pb-6">
            <button type="button" class="proof-card group relative z-10 flex w-full cursor-pointer flex-col gap-3 rounded-xl border border-line bg-raised p-4 text-left transition-colors hover:border-fg/25 sm:flex-row sm:items-center sm:justify-between sm:gap-4" data-lightbox data-src="${c.photo.src}" data-title="${t(c.photo.title)}" data-caption="${t(c.photo.caption)}">
              <div class="min-w-0 flex-1">
                <p class="text-[14px] font-semibold leading-5 text-fg">${t(c.photo.title)}</p>
                <p class="mt-1 text-[13px] leading-[1.55] text-fg2">${t(c.photo.caption)}</p>
              </div>
              <span class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-line bg-card px-3 py-1.5 font-sans text-[12px] font-medium leading-4 text-fg2 transition-colors group-hover:border-fg/20 group-hover:text-fg sm:self-center">${I.expand}<span>${t(ui.openPhoto)}</span></span>
            </button>
          </div>`
              : ''
          }
          <dl class="grid grid-cols-1 border-t border-line md:grid-cols-2">
            ${c.rows
              .map(
                (r, j) => `
            <div class="p-5 sm:p-6 ${j === 0 ? '' : j === 1 ? 'border-t border-line md:border-l md:border-t-0' : j % 2 === 1 ? 'border-t border-line md:border-l' : 'border-t border-line'}">
              <dt class="font-sans text-[13px] font-semibold leading-5 text-muted">${t(ui.work[r.k])}</dt>
              <dd class="mt-2 text-[15px] leading-[1.65]">${t(r.v)}</dd>
            </div>`
              )
              .join('')}
          </dl>
        </div>
      </article>`
        )
        .join('')}
    </div>
  </section>`
}

function skillsSection() {
  return `
  <section id="skills" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="skills-title">
    ${sectionHead('skills', t(ui.skills.title))}
    <div class="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      ${skills
        .map(
          (s, i) => `
      <div class="reveal border-t border-line pt-4" style="--d:${i * 60}ms">
        <h3 class="mb-4 text-[14px] font-semibold text-muted">${t(s.title)}</h3>
        <ul class="space-y-2.5 text-[15px] leading-[1.65]">
          ${s.items[lang].map((x) => `<li>${x}</li>`).join('')}
        </ul>
      </div>`
        )
        .join('')}
    </div>
  </section>`
}

function experienceSection() {
  const now = t(ui.experience.now)
  return `
  <section id="experience" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="experience-title">
    ${sectionHead('experience', t(ui.experience.title))}
    <ol class="divide-y divide-line border-y border-line">
      ${experience
        .map(
          (e, i) => `
      <li class="reveal link-row grid gap-1 py-5 sm:grid-cols-[200px_1fr_220px] sm:gap-6" style="--d:${i * 40}ms">
        <p class="tnum font-mono text-[13px] leading-6 text-fg2">${localizeMonths(e.period.replace('now', now))}</p>
        <div>
          <p class="text-[16px] font-medium leading-[1.5]">${t(e.role)}</p>
          <p class="text-[15px] leading-[1.6] text-fg2">${e.org}</p>
        </div>
        <p class="text-[14px] leading-6 text-muted sm:text-right">${t(e.place)}</p>
      </li>`
        )
        .join('')}
    </ol>
    <div class="reveal mt-10">
      <h3 class="mb-4 text-[14px] font-semibold text-muted">${t(ui.experience.education)}</h3>
      <ul class="divide-y divide-line border-y border-line">
        ${education
          .map(
            (e) => `
        <li class="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
          <p class="tnum font-mono text-[13px] leading-6 text-fg2">${e.period}</p>
          <p class="text-[15px] leading-[1.65]">${e.name} <span class="text-fg2">· ${t(e.detail)}</span></p>
        </li>`
          )
          .join('')}
      </ul>
    </div>
  </section>`
}

function certsSection() {
  return `
  <section id="certs" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="certs-title">
    ${sectionHead('certs', t(ui.certs.title), count(certs.length))}
    <ul class="grid gap-4 sm:grid-cols-2">
      ${certs
        .map(
          (c, i) => `
      <li class="spot reveal flex flex-col rounded-xl border border-line bg-card p-5" style="--d:${(i % 2) * 60}ms">
        <p class="text-[16px] font-semibold leading-[1.45]">${c.name}</p>
        <p class="mt-1 text-[14px] leading-[1.6] text-fg2">${c.issuer}${c.detail ? ` · ${t(c.detail)}` : ''}</p>
        <a class="relative z-10 mt-auto inline-flex items-center gap-2 self-start pt-4 text-[14px] font-medium leading-5 text-accent-text hover:underline" href="${c.link}" target="_blank" rel="noopener noreferrer" aria-label="${t(ui.certs.verify)}: ${c.name}">${t(ui.certs.verify)}${I.out}</a>
      </li>`
        )
        .join('')}
    </ul>
  </section>`
}

function nowSection() {
  return `
  <section id="now" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="now-title">
    <div class="reveal mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 id="now-title" class="text-[28px] font-semibold leading-[1.18] sm:text-[34px]">${t(nowBuilding.title)}</h2>
        <p class="mt-2 max-w-[44rem] text-[15px] leading-[1.6] text-fg2">${t(nowBuilding.lead)}</p>
      </div>
      <p class="inline-flex shrink-0 items-center gap-2 tnum font-mono text-[12px] leading-4 text-muted">
        <span class="status-dot size-2 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
        <span>${t(nowBuilding.updated)}</span>
      </p>
    </div>
    <ol class="grid gap-4 sm:grid-cols-2">
      ${nowBuilding.items
        .map(
          (item, i) => `
      <li class="spot reveal flex flex-col rounded-xl border border-line bg-card p-5 sm:p-6" style="--d:${(i % 2) * 60}ms">
        <p class="flex items-center justify-between gap-3">
          <span class="text-[13px] font-medium leading-5 text-muted">${t(item.area)}</span>
          <span data-scramble class="tnum font-mono text-[12px] leading-4 text-muted">${String(i + 1).padStart(2, '0')}</span>
        </p>
        <h3 class="mt-3 text-[16px] font-semibold leading-[1.45] text-fg">${t(item.title)}</h3>
        <p class="mt-2 text-[14px] leading-[1.6] text-fg2">${t(item.detail)}</p>
        ${
          item.tags?.length
            ? `
        <ul class="mt-auto flex flex-wrap gap-1.5 pt-4">
          ${item.tags.map((tag) => `<li class="rounded-md border border-line bg-raised px-2 py-0.5 font-mono text-[11px] leading-4 text-fg2">${tag}</li>`).join('')}
        </ul>`
            : ''
        }
        ${
          item.links?.length
            ? `
        <div class="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-4">
          ${item.links
            .map(
              (l) => `
          <a class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-raised px-3 text-[13px] font-medium leading-5 text-fg transition-colors hover:border-accent/45 hover:text-accent-text" href="${l.href}" target="_blank" rel="noopener noreferrer" aria-label="${l.label}, ${t(item.area)}">
            <span>${l.label}</span>${I.out}
          </a>`
            )
            .join('')}
        </div>`
            : ''
        }
      </li>`
        )
        .join('')}
    </ol>
  </section>`
}

function servicesSection() {
  return `
  <section id="services" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="services-title">
    <div class="spot reveal rounded-2xl border border-line bg-card p-6 sm:p-10">
      <div class="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-12">
        <div class="flex flex-col">
          <p class="inline-flex items-center gap-2 font-sans text-[13px] font-medium text-fg2">
            <span class="status-dot size-2 shrink-0 rounded-full bg-accent"></span>
            <span>${t(services.badge)}</span>
          </p>
          <h2 id="services-title" class="mt-4 text-[28px] font-semibold leading-[1.18] sm:text-[34px]">${t(services.title)}</h2>
          <p class="mt-4 text-[15px] leading-[1.65] text-fg2">${t(services.availability)}</p>
          <div class="mt-6 rounded-xl border border-line bg-raised/70 p-4">
            <p class="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">${t(services.workflowLabel)}</p>
            <p class="mt-1.5 text-[13px] leading-[1.6] text-fg2">${t(services.workflow)}</p>
            <ul class="mt-3 flex flex-wrap gap-1.5">
              ${services.infraTags.map((tag) => `<li class="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] leading-4 text-fg2">${tag}</li>`).join('')}
            </ul>
          </div>
          <div class="mt-6 lg:mt-auto lg:pt-6">
            <a class="relative z-10 btn btn-primary" href="${profile.phoneHref}" target="_blank" rel="noopener noreferrer">
              ${I.message}<span>${t(services.cta)}</span>${I.out}
            </a>
          </div>
        </div>
        <ol class="divide-y divide-line border-t border-line pt-2 lg:border-t-0 lg:pt-0">
          ${services.items
            .map(
              (item, i) => `
          <li class="reveal grid gap-1 py-4 sm:grid-cols-[36px_1fr] sm:gap-4 ${i === 0 ? 'lg:pt-0' : ''} ${i === services.items.length - 1 ? 'pb-0' : ''}" style="--d:${i * 40}ms">
            <span data-scramble class="tnum font-mono text-[12px] leading-6 text-muted">${String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 class="text-[16px] font-semibold leading-6 text-fg">${t(item.title)}</h3>
              <p class="mt-1 text-[14px] leading-[1.6] text-fg2">${t(item.detail)}</p>
            </div>
          </li>`
            )
            .join('')}
        </ol>
      </div>

      <div class="mt-10 border-t border-line pt-8">
        <div class="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h3 class="text-[16px] font-semibold text-fg">${t(services.proofHeading)}</h3>
          <p class="text-[13px] text-muted">${t(services.proofHint)}</p>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          ${services.proof
            .map(
              (p, i) => `
          <button type="button" class="proof-card relative z-10 flex cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-raised text-left transition-colors hover:border-fg/25" data-lightbox data-proof-idx="${i}" data-src="${p.src}" data-title="${t(p.title)}" data-caption="${t(p.caption)}">
            <div class="proof-thumb aspect-[4/3] w-full overflow-hidden bg-bg">
              <img src="${p.src}" alt="${t(p.title)}" loading="lazy" decoding="async" class="h-full w-full object-cover" />
            </div>
            <div class="p-3 sm:p-4">
              <p class="text-[13px] font-semibold leading-[1.35] text-fg sm:text-[14px] sm:leading-5">${t(p.title)}</p>
              <p class="mt-1 text-[12px] leading-[1.45] text-fg2 sm:text-[13px] sm:leading-[1.55]">${t(p.caption)}</p>
            </div>
          </button>`
            )
            .join('')}
        </div>
        <div class="mt-8 border-t border-line pt-8">
          <div class="mb-4 flex items-baseline justify-between gap-2">
            <h3 class="text-[16px] font-semibold text-fg">${t(services.websitesHeading)}</h3>
            <span data-scramble class="tnum font-mono text-[12px] leading-4 text-muted">${String(services.websites.length).padStart(2, '0')}</span>
          </div>
          <div class="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            ${services.websites
              .map(
                (w) => `
            <article class="web-card flex flex-col overflow-hidden rounded-xl border border-line bg-raised">
              <button type="button" class="proof-card group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-line bg-bg text-left" data-lightbox data-src="${w.src}" data-title="${w.title}" data-caption="${t(w.detail)}" aria-label="${t(ui.previewSite)}: ${w.title}">
                <img src="${w.src}" alt="${t(w.alt)}" loading="lazy" decoding="async" class="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]" />
                <span class="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2 py-1 font-sans text-[11px] font-medium text-white backdrop-blur-xs transition-opacity group-hover:bg-black/85">${I.expand}</span>
              </button>
              <div class="flex flex-1 flex-col p-4">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-[12px] leading-4 text-muted">${t(w.type)}</span>
                  <a class="inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 py-0.5 -mr-1.5 font-mono text-[12px] font-medium leading-4 text-accent-text transition-colors hover:bg-accent/10 hover:underline" href="${w.href}" target="_blank" rel="noopener noreferrer" aria-label="${t(ui.visitSite)}: ${w.title}">
                    <span class="status-dot size-2 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
                    <span>${w.label}</span>
                    ${I.out}
                  </a>
                </div>
                <h4 class="mt-2 text-[15px] font-semibold leading-5 text-fg"><a class="transition-colors hover:text-accent-text" href="${w.href}" target="_blank" rel="noopener noreferrer">${w.title}</a></h4>
                <p class="mt-1.5 text-[13px] leading-[1.55] text-fg2">${t(w.detail)}</p>
                <ul class="mt-auto flex flex-wrap gap-1.5 pt-3.5">
                  ${w.stack.map((s) => `<li class="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] leading-4 text-muted">${s}</li>`).join('')}
                </ul>
              </div>
            </article>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  </section>`
}

function faqSection() {
  return `
  <section id="faq" class="mx-auto max-w-[1120px] px-6 py-12 sm:px-8 sm:py-16" aria-labelledby="faq-title">
    ${sectionHead('faq', t(faq.title), count(faq.items.length))}
    <div class="reveal divide-y divide-line border-y border-line">
      ${faq.items
        .map(
          (item, i) => `
      <details class="faq-item group" ${i === 0 ? 'open' : ''}>
        <summary class="faq-summary flex cursor-pointer items-center justify-between gap-4 py-4 text-[15px] font-semibold leading-[1.5] text-fg sm:py-5">
          <span>${t(item.q)}</span>
          <span class="faq-chevron inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-card text-fg2 transition-colors group-hover:border-fg/25 group-hover:text-fg">${I.chevron}</span>
        </summary>
        <div class="pb-5 pr-10 text-[15px] leading-[1.65] text-fg2">${t(item.a)}</div>
      </details>`
        )
        .join('')}
    </div>
  </section>`
}

function contact() {
  return `
  <footer id="contact" class="border-t border-line">
    <div class="mx-auto max-w-[1120px] px-6 py-16 sm:px-8 sm:py-24">
      <h2 class="reveal max-w-[24ch] text-[28px] font-semibold leading-[1.18] sm:text-[34px]">${t(ui.contact.lead)}</h2>
      <div class="reveal mt-8 flex flex-wrap items-center gap-3">
        <button data-copy class="btn btn-primary" type="button">
          <span class="copy-ic">${I.copy}</span>
          <span class="copy-label">${t(ui.copyEmail)}</span>
        </button>
        <a class="btn btn-secondary" href="${profile.cv}" download>${I.download}${t(ui.downloadCv)}</a>
        <a class="btn btn-secondary" href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">${I.linkedin}<span>${t(ui.linkedin)}</span>${I.out}</a>
      </div>
      <ul class="reveal mt-6 grid gap-2 sm:max-w-[480px]">
        <li><a class="link-row flex h-11 items-center justify-between rounded-lg px-3 text-fg2 hover:text-fg" href="mailto:${profile.email}"><span>${profile.email}</span>${I.out}</a></li>
        <li><a class="link-row flex h-11 items-center justify-between rounded-lg px-3 text-fg2 hover:text-fg" href="${profile.phoneHref}" target="_blank" rel="noopener noreferrer"><span><span class="text-muted">${t(ui.contact.phone)}</span> <span class="tnum">${profile.phone}</span></span>${I.out}</a></li>
        <li><a class="link-row flex h-11 items-center justify-between rounded-lg px-3 text-fg2 hover:text-fg" href="${profile.github}" target="_blank" rel="noopener noreferrer"><span>${t(ui.github)}</span>${I.out}</a></li>
      </ul>
      <p class="mt-16 flex flex-wrap items-center gap-x-2 font-sans text-[13px] leading-[1.6] text-muted">
        <span>© 2026 ${profile.name}</span><span aria-hidden="true">·</span><span>${t(ui.place)}</span><span aria-hidden="true">·</span>
        <span class="tnum font-mono text-fg2" data-clock>--:--:--</span><span>${t(ui.clock)}</span>
      </p>
    </div>
  </footer>`
}

let revealObs
let sectionObs

function observe() {
  revealObs?.disconnect()
  sectionObs?.disconnect()
  const items = document.querySelectorAll('.reveal')
  if (!firstRender || reduceMotion) {
    items.forEach((el) => el.classList.add('in'))
  } else {
    revealObs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            revealObs.unobserve(e.target)
          }
        }),
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    )
    items.forEach((el) => revealObs.observe(el))
  }

  const NAV_MAP = {
    services: 'services',
    work: 'work',
    now: 'work',
    experience: 'experience',
    certs: 'certs',
    skills: 'skills',
    faq: 'skills',
    contact: 'contact',
  }
  const setActive = (rawId) => {
    const id = NAV_MAP[rawId] || ''
    currentSection = id
    document.querySelectorAll('[data-nav]').forEach((a) => {
      if (a.dataset.nav === id) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    })
    if (id && window.innerWidth < 1024) {
      const strip = document.querySelector('.nav-strip')
      const pill = strip?.querySelector(`[data-nav="${id}"]`)
      if (strip && pill) {
        strip.scrollTo({
          left: Math.max(0, pill.offsetLeft - (strip.clientWidth - pill.offsetWidth) / 2),
          behavior: reduceMotion ? 'auto' : 'smooth',
        })
      }
    }
  }
  sectionObs = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id === 'top' ? '' : e.target.id)
      }),
    { rootMargin: '-45% 0px -50% 0px' }
  )
  ;['top', ...navItems, 'now', 'faq'].forEach((id) => {
    const el = document.getElementById(id)
    if (el) sectionObs.observe(el)
  })
}

function render() {
  const isInitial = firstRender
  const activeId = document.activeElement?.id
  root.lang = lang
  const app = document.getElementById('app')
  app.innerHTML =
    header() + `<main>${hero()}${servicesSection()}${work()}${nowSection()}${experienceSection()}${certsSection()}${skillsSection()}${faqSection()}</main>` + contact()
  bind()
  bindVisuals(isInitial)
  observe()
  tick()
  firstRender = false
  if (isInitial) {
    root.dataset.mounted = 'true'
    if (location.hash.length > 1) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' })
    }
  } else if (activeId) {
    document.getElementById(activeId)?.focus({ preventScroll: true })
  }
}

// Live clock, Western Indonesia Time
const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})
function tick() {
  const s = fmt.format(new Date())
  document.querySelectorAll('#clock, [data-clock]').forEach((el) => (el.textContent = s))
}
setInterval(tick, 1000)

let copyTimer
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = profile.email
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  const labels = document.querySelectorAll('.copy-label')
  if (!labels.length) return
  labels.forEach((el) => (el.textContent = t(ui.copied)))
  document.querySelectorAll('.copy-ic').forEach((el) => (el.innerHTML = I.check))
  document.getElementById('copy-status').textContent = `${t(ui.copied)}: ${profile.email}`
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    document.querySelectorAll('.copy-label').forEach((el) => (el.textContent = t(ui.copyEmail)))
    document.querySelectorAll('.copy-ic').forEach((el) => (el.innerHTML = I.copy))
  }, 2000)
}

function bind() {
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', copyEmail))
  document.getElementById('lang-btn').addEventListener('click', () => {
    lang = lang === 'en' ? 'id' : 'en'
    try { localStorage.setItem('lang', lang) } catch {}
    render()
  })
  document.getElementById('theme-btn').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
    render()
  })
  document.querySelectorAll('[data-lightbox]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (btn.dataset.proofIdx !== undefined) openProofLightbox(Number(btn.dataset.proofIdx))
      else openLightbox(btn.dataset.src, btn.dataset.title, btn.dataset.caption)
    })
  )
}

// Accessible image lightbox using native <dialog>
let proofIdx = -1
const lightbox = document.createElement('dialog')
lightbox.id = 'lightbox'
lightbox.className = 'lightbox'
lightbox.setAttribute('aria-labelledby', 'lightbox-title')
lightbox.innerHTML = `
  <div class="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
    <h3 id="lightbox-title" class="min-w-0 font-sans text-[14px] font-semibold tracking-normal text-fg sm:text-[15px]"></h3>
    <button id="lightbox-close" type="button" class="icon-btn shrink-0" aria-label="Close">${I.close}</button>
  </div>
  <div class="flex h-[48vh] items-center justify-center bg-bg p-3 sm:h-[62vh] sm:p-4">
    <img id="lightbox-img" alt="" class="max-h-full w-auto max-w-full rounded-lg object-contain" />
  </div>
  <div class="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
    <p id="lightbox-caption" class="text-[13px] leading-[1.55] text-fg2 sm:text-[14px] sm:leading-[1.6]"></p>
    <div id="lightbox-nav" class="flex shrink-0 items-center justify-end gap-1.5">
      <button id="lightbox-prev" type="button" class="icon-btn border border-line bg-raised" aria-label="Previous photo">${I.prev}</button>
      <span id="lightbox-count" class="px-1.5 tnum font-mono text-[12px] text-muted" aria-live="polite"></span>
      <button id="lightbox-next" type="button" class="icon-btn border border-line bg-raised" aria-label="Next photo">${I.next}</button>
    </div>
  </div>
`
document.body.appendChild(lightbox)

function showLightboxContent(src, title, caption, showNav) {
  const img = document.getElementById('lightbox-img')
  img.src = src
  img.alt = title
  document.getElementById('lightbox-title').textContent = title
  document.getElementById('lightbox-caption').textContent = caption
  document.getElementById('lightbox-close').setAttribute('aria-label', t(ui.close))
  const nav = document.getElementById('lightbox-nav')
  nav.classList.toggle('hidden', !showNav)
  nav.classList.toggle('flex', showNav)
  if (showNav) {
    document.getElementById('lightbox-prev').setAttribute('aria-label', t(ui.prev))
    document.getElementById('lightbox-next').setAttribute('aria-label', t(ui.next))
    document.getElementById('lightbox-count').textContent = `${proofIdx + 1} / ${services.proof.length}`
  }
  if (!lightbox.open) lightbox.showModal()
}

function openLightbox(src, title, caption) {
  proofIdx = -1
  showLightboxContent(src, title, caption, false)
}

function openProofLightbox(idx) {
  const len = services.proof.length
  proofIdx = ((idx % len) + len) % len
  const item = services.proof[proofIdx]
  showLightboxContent(item.src, t(item.title), t(item.caption), true)
}

function stepProof(delta) {
  if (proofIdx < 0) return
  openProofLightbox(proofIdx + delta)
}

document.getElementById('lightbox-prev').addEventListener('click', () => stepProof(-1))
document.getElementById('lightbox-next').addEventListener('click', () => stepProof(1))
function clearLightboxImg() {
  proofIdx = -1
  document.getElementById('lightbox-img')?.removeAttribute('src')
}
document.getElementById('lightbox-close').addEventListener('click', () => {
  lightbox.close()
  clearLightboxImg()
})
lightbox.addEventListener('close', clearLightboxImg)
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    lightbox.close()
    clearLightboxImg()
  }
})

// Cursor spotlight: feed pointer position to the hovered card
document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  const card = e.target.closest?.('.spot')
  if (!card) return
  const r = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${e.clientX - r.left}px`)
  card.style.setProperty('--my', `${e.clientY - r.top}px`)
})

// Mono scramble: short character decode on hover
const GLYPHS = '0123456789ABCDEF#/<>_'
const KEEP = /[\s·–\-.,:()/]/
function scramble(el) {
  if (reduceMotion || el._busy) return
  const final = (el.dataset.final ??= el.textContent)
  const dur = 200
  const t0 = performance.now()
  el._busy = true
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur)
    const settled = Math.floor(p * final.length)
    el.textContent = [...final]
      .map((ch, i) => (i < settled || KEEP.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join('')
    if (p < 1) requestAnimationFrame(step)
    else {
      el.textContent = final
      el._busy = false
    }
  }
  requestAnimationFrame(step)
}
document.addEventListener('pointerover', (e) => {
  const el = e.target.closest?.('[data-scramble]')
  if (el && !el.contains(e.relatedTarget)) scramble(el)
})

document.addEventListener('keydown', (e) => {
  if (document.getElementById('intro') || lightbox.open) {
    if (lightbox.open && proofIdx >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      stepProof(e.key === 'ArrowLeft' ? -1 : 1)
    }
    return
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.target.closest('input, textarea, select, [contenteditable]')) return
  const k = e.key.toLowerCase()
  if (k === 'c') copyEmail()
  if (k === 'r') {
    const a = document.createElement('a')
    a.href = profile.cv
    a.download = 'CV.pdf'
    a.click()
  }
})

const INTRO_KEY = 'intro_seen'
function hasSeenIntro() {
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}
function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {}
}

function runIntroIfNeeded() {
  if (reduceMotion || hasSeenIntro()) {
    root.classList.remove('intro-pending', 'intro-active', 'intro-waiting', 'intro-revealing')
    return
  }

  root.classList.add('intro-active', 'intro-waiting')
  const introEl = document.createElement('div')
  introEl.id = 'intro'
  introEl.className = 'intro-root'
  introEl.setAttribute('role', 'region')
  introEl.setAttribute('aria-label', 'Intro')
  introEl.innerHTML = `
    <div class="intro-shutter intro-shutter--top" aria-hidden="true"></div>
    <div class="intro-shutter intro-shutter--bottom" aria-hidden="true"></div>
    <div class="intro-center">
      <div class="intro-meta" aria-hidden="true">
        <p class="intro-sub">${t(ui.introSub)}</p>
        <div class="intro-track"><div class="intro-bar"></div></div>
      </div>
      <div class="intro-cta-wrap">
        <span class="intro-pulse-ring" aria-hidden="true"></span>
        <button id="intro-enter" type="button" class="intro-enter">
          <span>${t(ui.enterIntro)}</span>
          ${I.enterArrow}
        </button>
      </div>
      <button id="intro-skip" type="button" class="intro-skip" aria-label="${t(ui.skipIntroAria)}">${t(ui.skipIntro)}</button>
    </div>
    <div class="intro-stage" aria-hidden="true">
      <div id="intro-brand" class="intro-brand">
        <span class="intro-brand-dot status-dot"></span>
        <span class="intro-brand-text">${profile.name}</span>
      </div>
    </div>
  `
  document.body.appendChild(introEl)
  root.classList.remove('intro-pending')

  let readyTimer = 0
  let autoTimer = 0
  let liftTimer = 0
  let doneTimer = 0
  let stage2Started = false
  let finished = false
  let touchStartX = 0
  let touchStartY = 0

  const finishIntro = () => {
    if (finished) return
    finished = true
    markIntroSeen()
    clearAll()
    root.classList.remove('intro-active', 'intro-pending')
    introEl.remove()
  }

  const triggerStage2 = () => {
    if (stage2Started || finished) return
    stage2Started = true
    clearTimeout(readyTimer)
    clearTimeout(autoTimer)
    window.removeEventListener('wheel', onWheel)
    introEl.removeEventListener('touchstart', onTouchStart)
    introEl.removeEventListener('touchmove', onTouchMove)

    introEl.classList.add('is-ready', 'is-rippling')

    liftTimer = setTimeout(() => {
      if (finished) return
      root.classList.remove('intro-waiting')
      root.classList.add('intro-revealing')

      const introBrand = document.getElementById('intro-brand')
      const target = document.getElementById('header-brand-lockup')
      if (!introBrand || !target) return finishIntro()

      introBrand.style.animation = 'none'
      const first = introBrand.getBoundingClientRect()
      const last = target.getBoundingClientRect()
      const scale = first.width > 0 ? last.width / first.width : 0.7
      const dx = last.left - first.left
      const dy = last.top - first.top + (last.height - first.height * scale) / 2

      void introBrand.offsetWidth
      introEl.classList.add('is-parting')
      introBrand.classList.add('is-gliding')
      introBrand.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
    }, 90)

    doneTimer = setTimeout(finishIntro, 850)
  }

  const skipIntro = () => {
    if (finished) return
    finished = true
    markIntroSeen()
    clearAll()
    root.classList.remove('intro-active', 'intro-pending', 'intro-waiting', 'intro-revealing')
    root.classList.add('intro-skipped')
    introEl.classList.add('is-skipping')
    setTimeout(() => introEl.remove(), 170)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      skipIntro()
    } else if (!stage2Started && (e.key === 'Enter' || e.key === ' ') && document.activeElement?.id !== 'intro-skip') {
      e.preventDefault()
      triggerStage2()
    }
  }
  const onWheel = (e) => {
    e.preventDefault()
    if (!stage2Started && (Math.abs(e.deltaY) > 4 || Math.abs(e.deltaX) > 4)) {
      triggerStage2()
    }
  }
  const onTouchStart = (e) => {
    if (e.target.closest?.('button')) return
    const t0 = e.touches?.[0]
    if (t0) {
      touchStartX = t0.clientX
      touchStartY = t0.clientY
    }
  }
  const onTouchMove = (e) => {
    if (e.target.closest?.('button')) return
    e.preventDefault()
    const t0 = e.touches?.[0]
    if (!stage2Started && t0) {
      const dx = Math.abs(t0.clientX - touchStartX)
      const dy = Math.abs(t0.clientY - touchStartY)
      if (dx > 10 || dy > 10) triggerStage2()
    }
  }

  function clearAll() {
    clearTimeout(readyTimer)
    clearTimeout(autoTimer)
    clearTimeout(liftTimer)
    clearTimeout(doneTimer)
    document.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('wheel', onWheel)
    introEl.removeEventListener('touchstart', onTouchStart)
    introEl.removeEventListener('touchmove', onTouchMove)
  }

  document.addEventListener('keydown', onKeyDown)
  window.addEventListener('wheel', onWheel, { passive: false })
  introEl.addEventListener('touchstart', onTouchStart, { passive: true })
  introEl.addEventListener('touchmove', onTouchMove, { passive: false })

  document.getElementById('intro-enter')?.addEventListener('click', triggerStage2)
  document.getElementById('intro-skip')?.addEventListener('click', skipIntro)

  readyTimer = setTimeout(() => {
    if (finished || stage2Started) return
    introEl.classList.add('is-ready')
    document.getElementById('intro-enter')?.focus({ preventScroll: true })
    autoTimer = setTimeout(triggerStage2, 2500)
  }, 680)
}

render()
runIntroIfNeeded()
initFluid(document.getElementById('fluid-bg'))
