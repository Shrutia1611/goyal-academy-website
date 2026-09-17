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

## Backlog
- P0: Client replaces PhotoSlot placeholders with real photos; client supplies Facebook/LinkedIn URLs (buttons currently toast "coming soon")
- P1: Admin page to view saved enquiries (/api/enquiries data); real YouTube video embeds (needs video IDs); Instagram live feed widget (Elfsight/SnapWidget)
- P2: Hindi toggle for T&C, results filtering by year/class, downloadable syllabus PDFs

## Next Tasks
1. Collect real photos from client → replace slots
2. Get Facebook/LinkedIn page URLs → activate footer/social buttons
3. Get YouTube video IDs → embed in Online Videos section
4. Optional: enquiry admin dashboard
