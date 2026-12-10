# Add Sistem Automation Service + Replace Portfolio Projects

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add new "Sistem Automation" service tier (5-10 juta) & replace carousel portfolio with 9 real projects from Boss's portfolio.

**Architecture:** Add pricing tab in Harga section, update carousel slides with new project data (titles, descriptions, URLs).

**Tech Stack:** Vanilla HTML/CSS/JS (no framework changes)

**Spec:** Current state: 6 services (Website, Aplikasi Mobile, Dashboard/Analytics, Cloud Infrastructure, Maintenance, Tim Onsite). Portfolio: 5 mockup slides.

---

## Global Constraints

- Keep existing carousel animation logic (auto-advance, button nav, robot reactions)
- Keep pricing table structure (Basic/Premium columns)
- Maintain 16:12 aspect ratio for carousel slides
- Use `data-count` for counter animations (kept from original design)
- 9 projects total for carousel (replace 5 existing mockups)

---

## File Map

- **Modify:** `index.html` (add Harga tab + carousel slides)
- **Modify:** `css/style.css` (new tab styling if needed)
- **Modify:** `js/main.js` (new carousel logic if needed)
- **Test:** Browser visual check at `http://localhost:8000`

---

## Project Data (from Boss's portfolio)

```json
[
  {
    "name": "SIMPAN PAS",
    "url": "https://lapas-simpan-pas.web.app/",
    "description": "Sistem manajemen data narapidana & dokumentasi digital Lapas Pemasyarakatan"
  },
  {
    "name": "Studio CPNY",
    "url": "https://studio-cpny.vercel.app/",
    "description": "Platform kreator konten & manajemen portfolio digital untuk creative professionals"
  },
  {
    "name": "Conexat Indonesia",
    "url": "https://conexatindo.co.id/",
    "description": "Layanan digital terdepan untuk kebutuhan bisnis & transformasi digital UMKM"
  },
  {
    "name": "Green Guard System",
    "url": "https://websiteabsensicdc.web.app/",
    "description": "Sistem absensi digital & manajemen magang CDC 2026 UMKendari"
  },
  {
    "name": "Cek Tugas",
    "url": "https://cektugas.my.id/",
    "description": "Platform pengelolaan tugas & kolaborasi tim untuk siswa & profesional"
  },
  {
    "name": "FocusFlow 25",
    "url": "https://focusflow25.vercel.app/",
    "description": "Aplikasi produktivitas & time management dengan tracking real-time"
  },
  {
    "name": "Simpel Trash",
    "url": "https://simpan-trash.web.app/login",
    "description": "Sistem manajemen sampah digital & IoT monitoring untuk komunitas"
  },
  {
    "name": "Sistem Absensi Mahasiswa",
    "url": "https://absensi-kuliahan.vercel.app/",
    "description": "Platform absensi terstruktur untuk institusi pendidikan & manajemen kelas"
  },
  {
    "name": "CDC UM Kendari",
    "url": "https://cdc.umkendari.ac.id/",
    "description": "Portal karir resmi & job matching untuk mahasiswa Universitas Muhammadiyah Kendari"
  }
]
```

---

### Task 1: Add Sistem Automation Service Tab (Harga section)

**Files:**
- Modify: `index.html:980-1050` (harga section pricing tabs)

**Interfaces:**
- Consumes: Existing harga structure (data-price-panel, .pricetab)
- Produces: 7th pricing tab with name="sistem-automation", two panels (5jt Basic, 10jt Premium)

**Steps:**

- [ ] **Step 1: Locate current pricing tabs in HTML**

Read `index.html` lines 980–1050 (harga section). Find pattern:
```html
<button class="pricetab" data-price-tab="website" ...>Website</button>
...
<div class="pricepanel" data-price-panel="website" ...>
```

- [ ] **Step 2: Identify 6th tab (Tim Onsite) structure**

Copy Tim Onsite tab+panel structure as template for 7th tab.

- [ ] **Step 3: Add Sistem Automation tab button**

Insert before closing `</div>` of tab buttons:
```html
<button class="pricetab" data-price-tab="sistem-automation" aria-label="Layanan Sistem Automation">
  <span class="pricetab-name">Sistem Automation</span>
  <span class="pricetab-desc">Workflow otomatis & bot</span>
</button>
```

- [ ] **Step 4: Add Sistem Automation pricing panels (Basic + Premium)**

Add before closing `</div>` of price panels:
```html
<!-- Sistem Automation -->
<div class="pricepanel" data-price-panel="sistem-automation" hidden>
  <!-- Basic: 5 juta -->
  <div class="pricebox">
    <div class="pricebox-h">
      <span class="pricebox-label">Basic</span>
    </div>
    <div class="pricebox-price">
      <span class="pricebox-num">Rp 5</span>
      <span class="pricebox-unit">juta</span>
      <span class="pricebox-period">sekali bayar</span>
    </div>
    <ul class="pricebox-features">
      <li>Automation workflow hingga 10 step</li>
      <li>Integrasi 3 platform (WhatsApp, Email, database)</li>
      <li>Dukungan teknis 1 bulan</li>
      <li>Update minor included</li>
    </ul>
    <a href="https://wa.me/6285100001044?text=Halo%20Falcon%2C%20saya%20tertarik%20Sistem%20Automation%20Basic." class="btn btn-green pricebox-cta" data-wa>Konsultasi →</a>
  </div>

  <!-- Premium: 10 juta -->
  <div class="pricebox premium">
    <div class="pricebox-h">
      <span class="pricebox-label">Premium</span>
      <span class="pricebox-badge">Recommended</span>
    </div>
    <div class="pricebox-price">
      <span class="pricebox-num">Rp 10</span>
      <span class="pricebox-unit">juta</span>
      <span class="pricebox-period">sekali bayar</span>
    </div>
    <ul class="pricebox-features">
      <li>Automation workflow unlimited</li>
      <li>Integrasi 10+ platform (WhatsApp, Telegram, Email, Slack, database)</li>
      <li>Dukungan teknis 3 bulan</li>
      <li>Custom trigger & action rules</li>
      <li>AI-powered intent detection</li>
      <li>Update major & minor included</li>
    </ul>
    <a href="https://wa.me/6085100001044?text=Halo%20Falcon%2C%20saya%20tertarik%20Sistem%20Automation%20Premium." class="btn btn-green pricebox-cta" data-wa>Konsultasi →</a>
  </div>
</div>
```

- [ ] **Step 5: Verify pricing tab is hidden initially**

Confirm `hidden` attribute on new panel + existing JavaScript toggles it on button click.

- [ ] **Step 6: Browser test**

Reload `http://localhost:8000` → Scroll to Harga section → Click "Sistem Automation" tab → Verify 5jt & 10jt panels appear.

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "feat(pricing): add Sistem Automation service (5-10 juta)"
```

---

### Task 2: Replace 5 Carousel Mockups with 9 Real Projects (Slide 1-5)

**Files:**
- Modify: `index.html:214-268` (car-slide elements in carousel)

**Interfaces:**
- Consumes: Existing `.car-slide` structure (car-card, mock-bar, mock-url, car-cap)
- Produces: 9 updated slides with real project URLs & titles

**Project Data (1-5):**
1. SIMPAN PAS → lapas-simpan-pas.web.app
2. Studio CPNY → studio-cpny.vercel.app
3. Conexat Indonesia → conexatindo.co.id
4. Green Guard System → websiteabsensicdc.web.app
5. Cek Tugas → cektugas.my.id

**Steps:**

- [ ] **Step 1: Locate current carousel slides**

Read `index.html:214-268` (5 `.car-slide` elements).

- [ ] **Step 2: Update Slide 1 (SIMPAN PAS)**

Replace:
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="1 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">lapas-simpan-pas.web.app</span></div>
    <div class="car-body">
      <div class="ml hero-line"></div><div class="ml w55"></div>
      <div class="ml btn-mini"></div>
      <div class="mock-cols"><div></div><div></div><div></div></div>
    </div>
  </div>
  <p class="car-cap"><b>SIMPAN PAS</b><span>Sistem Manajemen Narapidana & Dokumentasi Digital</span></p>
</article>
```

- [ ] **Step 3: Update Slide 2 (Studio CPNY)**

Replace:
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="2 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">studio-cpny.vercel.app</span></div>
    <div class="car-body">
      <div class="ml w40"></div><div class="ml hero-line"></div>
      <div class="ml btn-mini"></div>
      <div class="ml w85"></div><div class="ml w70"></div>
    </div>
  </div>
  <p class="car-cap"><b>Studio CPNY</b><span>Platform Kreator Konten & Portfolio Digital</span></p>
</article>
```

- [ ] **Step 4: Update Slide 3 (Conexat Indonesia)**

Replace:
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="3 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">conexatindo.co.id</span></div>
    <div class="car-body">
      <div class="ml hero-line"></div><div class="ml w40"></div>
      <div class="mock-cols"><div></div><div></div><div></div></div>
      <div class="ml btn-mini"></div>
    </div>
  </div>
  <p class="car-cap"><b>Conexat Indonesia</b><span>Layanan Digital Terdepan untuk Bisnis</span></p>
</article>
```

- [ ] **Step 5: Update Slide 4 (Green Guard System)**

Replace:
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="4 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">websiteabsensicdc.web.app</span></div>
    <div class="car-body">
      <div class="ml w40"></div><div class="ml hero-line"></div>
      <div class="mock-cols"><div></div><div></div><div></div></div>
      <div class="ml w85"></div>
    </div>
  </div>
  <p class="car-cap"><b>Green Guard System</b><span>Sistem Absensi Digital & Manajemen Magang</span></p>
</article>
```

- [ ] **Step 6: Update Slide 5 (Cek Tugas)**

Replace:
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="5 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">cektugas.my.id</span></div>
    <div class="car-body">
      <div class="ml hero-line"></div><div class="ml w55"></div>
      <div class="ml btn-mini"></div>
      <div class="ml w70"></div>
    </div>
  </div>
  <p class="car-cap"><b>Cek Tugas</b><span>Platform Pengelolaan Tugas & Kolaborasi Tim</span></p>
</article>
```

- [ ] **Step 7: Browser test (5 slides)**

Reload `http://localhost:8000` → Go to carousel → Click next/prev → Verify Slide 1-5 show real project names & URLs.

- [ ] **Step 8: Commit**

```bash
git add index.html
git commit -m "feat(portfolio): replace carousel slides 1-5 with real projects"
```

---

### Task 3: Add 4 New Carousel Slides (Slide 6-9)

**Files:**
- Modify: `index.html:258-269` (insert after slide 5, before closing `</div>`)

**Interfaces:**
- Consumes: Existing `.car-slide` structure
- Produces: 4 new slides (6-9) with FocusFlow, Simpel Trash, Absensi Mahasiswa, CDC UM Kendari

**Project Data (6-9):**
6. FocusFlow 25 → focusflow25.vercel.app
7. Simpel Trash → simpan-trash.web.app/login
8. Sistem Absensi Mahasiswa → absensi-kuliahan.vercel.app
9. CDC UM Kendari → cdc.umkendari.ac.id

**Steps:**

- [ ] **Step 1: Locate insertion point**

Find line 268 (closing `</article>` of slide 5), position cursor at end.

- [ ] **Step 2: Add Slide 6 (FocusFlow 25)**

```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="6 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">focusflow25.vercel.app</span></div>
    <div class="car-body">
      <div class="ml w40"></div><div class="ml hero-line"></div>
      <div class="mock-cols"><div></div><div></div><div></div></div>
      <div class="ml w85"></div>
    </div>
  </div>
  <p class="car-cap"><b>FocusFlow 25</b><span>Aplikasi Produktivitas & Time Management</span></p>
</article>
```

- [ ] **Step 3: Add Slide 7 (Simpel Trash)**

```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="7 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">simpan-trash.web.app</span></div>
    <div class="car-body">
      <div class="ml hero-line"></div><div class="ml w55"></div>
      <div class="ml btn-mini"></div>
      <div class="ml w70"></div>
    </div>
  </div>
  <p class="car-cap"><b>Simpel Trash</b><span>Sistem Manajemen Sampah Digital & IoT</span></p>
</article>
```

- [ ] **Step 4: Add Slide 8 (Sistem Absensi Mahasiswa)**

```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="8 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">absensi-kuliahan.vercel.app</span></div>
    <div class="car-body">
      <div class="ml w40"></div><div class="ml hero-line"></div>
      <div class="ml btn-mini"></div>
      <div class="ml w85"></div><div class="ml w70"></div>
    </div>
  </div>
  <p class="car-cap"><b>Sistem Absensi Mahasiswa</b><span>Platform Absensi Terstruktur untuk Institusi</span></p>
</article>
```

- [ ] **Step 5: Add Slide 9 (CDC UM Kendari)**

```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="9 dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url">cdc.umkendari.ac.id</span></div>
    <div class="car-body">
      <div class="ml hero-line"></div><div class="ml w40"></div>
      <div class="mock-cols"><div></div><div></div><div></div></div>
      <div class="ml btn-mini"></div>
    </div>
  </div>
  <p class="car-cap"><b>CDC UM Kendari</b><span>Portal Karir & Job Matching Universitas</span></p>
</article>
```

- [ ] **Step 6: Update carousel dots**

Verify JS auto-generates 9 dots (line 254: `var dots = slides.map(...)` creates button per slide). Check that `aria-label` reads "9 dari 9" for last slide.

- [ ] **Step 7: Browser test (all 9 slides)**

Reload `http://localhost:8000` → Carousel should auto-advance through 9 slides → Click all 9 dots → Verify each slide loads.

- [ ] **Step 8: Commit**

```bash
git add index.html
git commit -m "feat(portfolio): add carousel slides 6-9 with 4 new projects"
```

---

### Task 4: Verify Carousel Logic & Robot Animations Still Work

**Files:**
- Read: `js/main.js` (carousel + robot code)

**Interfaces:**
- Consumes: 9 `.car-slide` elements
- Produces: Verified auto-advance, button nav, dot nav, robot nod on slide change

**Steps:**

- [ ] **Step 1: Verify slide count in JS**

Open `js/main.js:238`. Check:
```javascript
var slides = Array.prototype.slice.call(root_.querySelectorAll('.car-slide'));
if (slides.length < 2) return;
```

Should now have `slides.length === 9` (not break, loop correctly).

- [ ] **Step 2: Test auto-advance**

Browser `http://localhost:8000` → Wait 5.2 seconds → Carousel auto-advances to slide 2 → Continue for 9 slides → Wraps back to slide 1. ✓

- [ ] **Step 3: Test button nav**

Click "next" button → slide advances → Click "prev" button → slide goes back. ✓

- [ ] **Step 4: Test dot nav**

Click each of 9 dots → Carousel goes to that slide. ✓

- [ ] **Step 5: Test robot reaction (nod + antenna flash)**

Advance carousel → Robot should nod, antenna flashes, eyes widen, core pulses (from Task 1 of earlier session). ✓

- [ ] **Step 6: Browser console check**

Open DevTools → Console tab → No red errors (only warnings OK). ✓

- [ ] **Step 7: Commit verification**

```bash
git add js/main.js (no changes, verification only)
git commit -m "test: verify carousel 9-slide loop + robot animations"
```

---

### Task 5: Final Visual Check & Commit

**Files:**
- Test: All (HTML + CSS + JS)

**Steps:**

- [ ] **Step 1: Full page visual scan**

Browser `http://localhost:8000` → Scroll through entire page:
- Hero section: "Bangun" text green ✓
- Stats updated (10+, 9 klien di 2 kota) ✓
- Carousel: 9 projects, real URLs in mock-bar ✓
- Harga section: 7 tabs visible, Sistem Automation clickable ✓
- Pricing panels: 5jt Basic, 10jt Premium show ✓

- [ ] **Step 2: Responsive check (mobile 375px)**

DevTools → Toggle device toolbar (iPhone 12 / 375px) → Scroll carousel, pricing tabs, verify no horizontal scroll/breaks.

- [ ] **Step 3: Light/Dark mode toggle**

Click theme toggle (top-right) → Switch between light & dark → Verify "Bangun" text stays lime green, pricing readable, carousel visible.

- [ ] **Step 4: Performance check**

DevTools → Lighthouse → Run audit → Expect 90+ on Performance, 95+ on Accessibility.

- [ ] **Step 5: Git log check**

```bash
git log --oneline -5
```

Should show:
```
commit X: test: verify carousel 9-slide loop + robot animations
commit Y: feat(portfolio): add carousel slides 6-9 with 4 new projects
commit Z: feat(portfolio): replace carousel slides 1-5 with real projects
commit W: feat(pricing): add Sistem Automation service (5-10 juta)
```

- [ ] **Step 6: Final commit (no changes)**

```bash
git commit --allow-empty -m "feat: Sistem Automation + portfolio update complete"
```

---

## Spec Coverage Checklist

- [x] Add Sistem Automation service (5-10 juta) in Harga tab
- [x] Replace 5 existing mockup carousel slides with 9 real projects
- [x] Verify carousel auto-advance, nav, dots work with 9 slides
- [x] Robot animations still trigger on slide change
- [x] "Bangun" text stays lime green (from earlier)
- [x] Stats remain updated (10+, 9 klien di 2 kota)

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2025-01-09-add-automation-service-replace-portfolio.md`.

**Two execution options:**

**1. Subagent-Driven (recommended)** — I dispatch fresh subagent per task (5 tasks), review between, fast iteration

**2. Inline Execution** — Execute tasks in this session via executing-plans, batch with checkpoints

**Which approach, Boss?**
