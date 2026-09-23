# Goyal Academy — Website PRD

## Original Problem Statement
Build a modern, premium, conversion-focused mobile-first website for Goyal Academy (coaching institute, Indore). Navy/Gold/Cream editorial design, Fraunces + Manrope typography, calm purposeful motion (framer-motion + lenis), kinetic hero with masked headline reveal, editorial marquee, 4 pages (Home, Menu/Explore, About Us, Visit Us), 17 clickable category tiles opening modals with full verbatim content (fees, timings, T&C, results, career guide, IPMAT/NPAT/SET/CUET comparison), enquiry form + PTM button via WhatsApp wa.me redirect (enquiry also saved to DB), photo gaps as elegant labeled placeholder slots (no AI photos), social links: YouTube @SunnyGoyalClasses, Instagram @goyalacademy2212.

## User Personas
- Parents researching coaching for Classes 1–12 in Indore
- Students targeting IIT-JEE / NEET / IPMAT / CUET / boards
- Existing parents booking PTMs, checking results/timings/notes

## Architecture
- Frontend: React 19 + Tailwind + framer-motion + lenis (smooth scroll). Pages: /, /explore, /about, /visit. Data centralized in src/data/content.js. WhatsApp helpers in src/lib/site.js.
- Backend: FastAPI + MongoDB (motor). POST /api/enquiries (validated), GET /api/enquiries.
- Photo placeholders: PhotoSlot component — swap inner content with real <img> later.

## Implemented (2026-09-17)
- 4-page site with sticky condensing navbar, gold WhatsApp demo CTA, mobile full-screen menu
- Kinetic masked-line hero, 3D tilt founder photo slot with glowing ring, editorial marquee, animated stats counters
- 17 category tiles (Home + Menu) → modals with full verbatim content: fee table + empathy note, batch timings, T&C, results DB (10th 2025 + 12th highlights + achievers), career guide accordion + exam pattern + syllabus-overlap star tables + prep strategy, notes drive (WhatsApp request), syllabus, courses, USP, faculty, 10 reasons, vision/message, gallery/social-work/videos slots, PTM button
- Enquiry form: validation (name/class/subject/10-digit), saves to MongoDB, then wa.me/919711177809 redirect with pre-filled message + toast
- About: founder story with trust badges, co-founder, vision/mission numbered blocks, journey milestones, faculty grid, USP, Giving Back section
- Visit: 4 campus cards with live Google Map embeds + Get Directions, click-to-call numbers, PTM + demo CTAs, admissions banner
- Footer with campuses, contacts, quick links, social icons, admissions micro-banner

## Implemented (2026-09-17, session 2)
- Re-theme: terracotta #C85329 / forest #2C3E35 / cream #FDFBF7 / surface #F3EFEA / amber #E8A838; fonts Plus Jakarta Sans (display) + DM Sans (body). Tailwind tokens: forest, terra, cream, surface, ink, dim, line, amber, leaf. (Old navy/gold tokens renamed via sed.)
- PhotoSlot placeholders removed (user request). New Photo.jsx: PhotoFrame (real img or elegant dark EmptyFrame), PhotoGrid (masonry + Lightbox).
- Admin (/admin, single password, JWT): Enquiries table (search, status new/contacted/admitted/closed, WhatsApp/call links, CSV export, delete) + Photo Manager (sections gallery/social/fees/vision/faculty (collage)/toppers (collage)/founder/cofounder; drag-drop multi upload with client-side compression, reorder, caption, delete).
- Backend: Emergent Object Storage (EMERGENT_LLM_KEY), photos collection (soft delete), /api/photos public list + file streaming (in-memory LRU), admin CRUD. GET /api/enquiries now admin-only.
- Public site wired: hero founder, toppers, faculty (Home/About/modal), gallery section on Home + Gallery modal, About founder/cofounder/vision photos/social grid, Fee chart image in Fees modal, Vision photos in Vision modal.
- Tested by testing_agent: iteration_1.json — backend 19/20 (only Cache-Control stripped by ingress), frontend 100%.

- (later same day) Toppers/Faculty sections are collage-only (no per-person tags). CollageSlider (full-width swipeable, arrows, dots, lightbox) on Home results. Admin 'Links & Videos' tab -> settings collection {facebook, linkedin, videos[]}; GET /api/settings public, PUT /api/admin/settings. Footer/social buttons use settings; Online Videos modal embeds YouTube (youtube-nocookie) from saved links.
- Slider autoplay (5s, pauses on hover, stops after touch/click, respects reduced-motion, only when in viewport). Home YouTube card embeds first saved video + 'All N videos' button opens Videos modal.
- 2026-09-18/19: Videos (MP4/WEBM/MOV ≤80MB) in Gallery & Social Work: chunked upload (POST /api/admin/uploads/chunk + /complete, 4MB chunks, client-side poster capture), disk cache /app/backend/media_cache with HTTP Range support, VideoTile + lightbox <video>. User has uploaded ~15 videos.
- 2026-09-19 RESTYLE (user spec): white bg + ivory #FBF7EF alt sections, navy #1B2340 text/headings/nav, gold #C9962B CTAs, category tones teal #0E7368 / violet #5B3B8C / berry #A62F45 (lib/tones.js; CATEGORIES have `tone`, PROGRAMS constant). Fonts: Cormorant Garamond (display) + Jost (body). Tailwind token names kept (forest=navy, terra=gold, cream=white, surface=ivory). 3D: ProgramStack (3 CSS-3D fanned program cards, cursor parallax on hover-capable devices only, hover lift, tap feedback) in hero beside portrait; StatsStrip cards rotateX depth reveal on scroll; layered multi-stop shadows via index.css rules on .bg-white.rounded-3xl etc.
- 2026-09-19 RESTRUCTURE (user spec, content-only): Routes: / (Home), /content, /gallery, /results, /about, /visit, /admin (/explore -> Content). Navbar CTA = PTM Appointment. Home sections: hero (tagline 'An Investment In Knowledge…', PROGRAM_LIST box, Enquire Now + Book Demo, portrait badges 15:1 & MPPSC 2019 + 2019 Interview Aspirant, ProgramStack), enquiry form (School field + mandatory T&C checkbox), 4 category cards (syllabus/courses/fees/timings), Book Demo banner, FacultyList (9 teachers, per-person photos via admin faculty tags), empty placeholder sections Terms & Parents' Feedback. Content page: Online Lectures (YouTube link + saved videos/placeholder), Notes placeholder + NOTES_GROUPS, Career roadmap accordion. Gallery page: students videos / gallery / social. Results page: toppers slider + ResultsBody + 'results' photos section. About: Vision&Mission -> Director's Message -> Faculty -> Marquee, Founder, CoFounder, Journey, USP, GivingBack. Visit: 3 campuses (Sanskar Sarovar removed). Data: TIMINGS (6 rows), SYLLABUS, FACULTY replaced, 7:1->15:1, 1st–7th->1st–6th, DEMO_MSG no Free/₹2000. Admin sections added: students(video), results, payment_upi, payment_cash, logo (Logo component + dynamic favicon). Backend: EnquiryCreate.school. Tested: iteration_2.json all pass.
- PENDING FROM USER: logo image file (upload via Admin > Photos > Site Logo, or send in chat).
- 2026-09-23 PASTEL 3D PASS (user spec): tokens forest=#2E4A3F deep sage (text/buttons), terra=#B8566B dusty rose (user rejected yellow/gold), pastel sage/blush/lavender/champagne; index.css overrides force all `bg-forest` sections/cards/footer to pastel gradient + dark text (no dark backgrounds). Animated ambient orbs (App.js .orbs), .glass + .tilt-card utilities. Lenis only on hover:hover devices (mobile uses native scroll). MobileCtaBar (Book Demo / Enquire / Call) fixed bottom <lg; footer pb-24 on mobile. Home hero: frame/ring + 15:1 badge + ProgramStack removed; MPPSC box + FOUNDER.lines below portrait. FACULTY = 13 mentors (lines[]; Chakresh & Aditi empty). TermsSection bilingual (TERMS_EN 13 / TERMS_HI 12) on Home. FounderMessage (QUOTES.message new text) + VisionMissionCards (VISION_MISSION) on Home & About. Fees PaymentOptions: UPI (photos from payment_upi + payment_cash) + text-only Cash/Installments. Results: TopperPhoto slots (toppers tag = student name; 'Collage (all toppers)' = untagged). CareerFlow 3D timeline replaces accordion. Drive links: settings.driveLinks[group] via admin; click → WhatsApp wa.me alert to 919711177809 + opens Drive (prefilled message, not server-side auto-send). Tests: iteration_3.json all pass (mobile-focused).
- 2026-09-23 LUXURY LIGHT PASS: user rejected pink/orange/yellow + still-dark blocks. Tokens now forest=#1C2333 (buttons/headings), terra=#0E5A47 emerald accent, ink=#1C1F26, backgrounds white/#F7F6F2/platinum tints. index.css tail forces every non-button .bg-forest & .bg-[#F3F5F7] element light, all opacity text classes to ≥0.8 dark, empty-frame light. Verified: no dark blocks (luminance<0.5) on Home.

## Backlog
- P0: Client uploads logo, faculty portraits, payment QR/cash images, student videos; pastes Facebook/LinkedIn/YouTube links in /admin; sends Terms & Conditions + Parents' Feedback text; confirms Jaishri Gupta & Lavanya Paniwani qualifications
- P1: Instagram live feed widget; async httpx for storage calls
- P2: Hindi toggle for T&C, results filtering by year/class, downloadable syllabus PDFs

## Next Tasks
1. User uploads real photos at /admin
2. User pastes Facebook/LinkedIn/YouTube links in admin (self-serve)
- 2026-09-18: LESSON — never bulk-delete via API filters; user uploads share the DB with my tests. Accidentally soft-deleted 15 user videos, restored via is_deleted=False. Only delete IDs I created myself.
