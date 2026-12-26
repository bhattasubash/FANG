# **Product Requirements Document (PRD) — Solo Digital Zine & Scrapbook Dump Maker (V1 MVP)**

| Document Attribute | Specification Details |
| :---- | :---- |
| **Status** | Draft — Ready for Build (V1 Solo MVP) |
| **Scope** | Web App (Mobile-first \+ Desktop) — 100% Login-Free, Local-First |
| **Target Build Timeline** | 4 Days |
| **Author** | Subash Bhatta |
| **Last Updated** | December 25, 2026 |

# **1\. Executive Summary & Vision**

Young people are increasingly fatigued by sterile, algorithmic feeds and clunky design tools. They love raw, tactile photo dumps and editorial zine aesthetics—but arranging photos in Canva or Figma takes 20 minutes of tedious manual dragging.

V1 is a login-free, local-first web app that turns 3–8 raw camera-roll photos and short notes into an editorial, tactile mini-zine or Instagram carousel in under 60 seconds. Instead of blank-canvas anxiety, users get smart auto-composition, a one-tap **"Shuffle Layout"** button powered by spring physics, and three curated tactile dials.

* **Strategic Sequencing:** V1 proves the solo creative magic and export quality with zero backend overhead. V2 layers on multiplayer "Pass-the-Zine" friend links, micro-audio voice notes, and a shareable Zine Shelf.

# **2\. Target Audience & Core Problem**

* **Target User:** Gen Z / college-age creators (17–24) who regularly post photo dumps, weekend recaps, trip diaries, and indie music moods on Instagram Stories, Carousels, WhatsApp, and Discord.  
* **The Problem:** Existing tools force an inefficient tradeoff:  
  * Solo design tools (Canva, Figma, PicCollage) are slow, bloated, and require manual X/Y pixel arranging.  
  * Existing zine tools are often iOS-only or lack instant, opinionated auto-composition.  
* **Value Proposition:** Drop photos, tap Shuffle until it hits the vibe, and export crisp, watermark-free-feeling 4:5 Carousels and 9:16 Story cards in under a minute—with no signup, no cloud upload latency, and zero privacy friction (*"Your photos never leave your device"*).

# **3\. Goals & Non-Goals (V1)**

## **In Scope (V1 Goals)**

* **Zero-Friction Access:** Fully functional login-free workflow executing 100% client-side.  
* **Intelligent Composition:** Smart deterministic auto-layout engine driven by a single-tap "Shuffle Layout" trigger.  
* **Tactile Styling:** 3 curated styling dials (Preset, Texture, Chaos) alongside automated date and serial stamps.  
* **Local Persistence:** Local auto-saving to "Your Shelf" via IndexedDB so returning users see past issues without an account.  
* **High-Fidelity Rendering:** Pixel-accurate, high-resolution rendering for Instagram 4:5 Carousels (PNG/ZIP) and 9:16 Stories.  
* **Extensible Foundations:** Future-proof data contracts enabling smooth integration of V2 "Friends Mode" without engine refactors.

## **Out of Scope (Deliberate Non-Goals for V1)**

* **Authentication:** No accounts, user logins, credentials, or profile management.  
* **Multiplayer Engine:** No real-time syncing, shared sessions, or invite links (deferred to V2).  
* **Freeform Canvas:** No manual drag-and-drop or arbitrary X/Y resizing (curated constraints are the core product).  
* **Remote Infrastructure:** No centralized database or cloud media buckets (\$0 hosting operational cost).  
* **Social Feeds:** No public discovery feeds, video timeline sequencing, social likes, or follow graphs.

# **4\. User Journey & Core Screens (4 Screens Total)**

## **Screen 1: The Zine Desk (Home / Landing)**

* **Hero Element:** Minimalist editorial header with a primary CTA: **"Start a New Issue"**.  
* **Visual Archive:** Horizontal "Your Shelf" ribbon populated from IndexedDB, displaying past issues as collectible covers and spines.  
* **Trust Anchor:** Explicit privacy guarantee: *"No login. Your photos stay on your device."*

## **Screen 2: The Drop Zone**

* **Asset Ingestion:** Multi-image selector supporting 3–8 photos (native mobile sheet or desktop drag-and-drop).  
* **Metadata Fields:** Optional Issue Title (e.g., *"December Recap"*), auto-filled Date Stamp, and a 1-line caption/lyric input per image (capped at \~120 chars).  
* **Silent Optimization:** Client-side background WebP image compression enforcing max 1200px bounds and under 300KB memory footprint per file.

## **Screen 3: The Compose Studio (The Core Toy)**

* **Immediate Spread:** Instantly displays a generated layout—bypassing blank-canvas paralysis.  
* **Floating Dock (4 Core Controls):**  
  * **Shuffle Layout:** Generates a new layout seed rendered through reactive spring physics.  
  * **Theme Preset:** *Paper Archive*, *Cut-and-Tape*, or *Minimal Print*.  
  * **Texture:** *Clean Matte*, *Newspaper Grain*, or *Wrinkled Paper*.  
  * **Chaos:** *Neat Grid*, *Slightly Scattered*, or *Full Scrapbook*.  
* **Dynamic Overlays:** Procedural torn-edge path masks, SVG masking tape accents, ambient drop shadows, and authentic print stamps.

## **Screen 4: The Export Modal**

* **Carousel Asset:** One-tap download of Instagram-ready 4:5 Carousel slides (individual high-res PNGs or consolidated ZIP).  
* **Story Asset:** One-tap download of a unified 9:16 vertical collage card.  
* **Non-Intrusive Tagging:** Replaces traditional watermarks with an editorial edge-stamp (e.g., `ISSUE #01 · 25.12.26`) styled to enhance the composition aesthetic.

# **5\. Technical Architecture & Data Model**

## **Architecture (100% Local-First)**

* **Application Framework:** Next.js (App Router), Tailwind CSS, Framer Motion (hosted via Vercel).  
* **Client Storage:** IndexedDB managed through Dexie.js or localforage (bypasses browser localStorage 5MB quota restrictions for image blobs).  
* **Asset Pipeline:** Silent HTML5 Canvas canvas-to-blob transcoding to WebP format (max dimension 1200px).  
* **Export Strategy:** Isolated off-screen render container pre-baking all webfonts and converting images to inline base64/blobs to safeguard against CORS faults, iOS Safari grain degradation, and typography flicker.

## **Core TypeScript Schema (V2-Ready)**

```
type PresetType = 'paper_archive' | 'cut_and_tape' | 'minimal_print';
type TextureType = 'matte' | 'grain' | 'wrinkled';
type ChaosLevel = 'grid' | 'scattered' | 'scrapbook';

interface Drop {
  id: string;
  authorName: string; // Defaults to local nickname/empty in V1; multi-author in V2
  imageData: string;  // Local Blob/ObjectURL in V1; Supabase Storage URL in V2
  caption?: string;
  tapeVariant?: string;
}

interface ZineIssue {
  id: string;
  title: string;
  preset: PresetType;
  texture: TextureType;
  chaos: ChaosLevel;
  layoutSeed: number;
  createdAt: number;
  drops: Drop[];
}
```

## **Deterministic Layout Engine**

* Structured as a pure function: `generateSpread(drops: Drop[], seed: number, chaos: ChaosLevel)`.  
* Employs a deterministic pseudo-random number generator (Mulberry32) to compute layout positions, rotational tilt ranges (-4° to \+4°), z-axis stacking, element scaling, and tape offsets.  
* Pure mathematical state eliminates the need to serialize coordinate arrays: modifying a single `layoutSeed` value reconstitutes the entire visual spread reliably across environments.

# **6\. Design Principles (Anti-Generic Aesthetic)**

* **Surface & Palette:** Warm cream and uncoated paper backgrounds, stark charcoal ink, subtle film noise, and a single editorial accent color. Explicitly avoids saturated purple/neon gradients and sterile SaaS UI tropes.  
* **Typography Hierarchy:** Expressive editorial serif (e.g., Recoleta / Instrument Serif) contrasted against high-impact condensed grotesque fonts (e.g., Anton / Oswald), paired with a functional monospace for time, index, and serial data.  
* **Tactile Response:** Spring animations mimicking tangible physical manipulation, SVG-rendered adhesive tape textures, rough paper deckle edges, and generous touch targets (minimum 44px).  
* **No Pills or Eyebrows:** Strictly zero decorative eyebrow tags, rounded status pills, or pill-shaped badges anywhere in the UI. Use plain editorial typography and rectangular tactile switches instead.  
* Zero Pills or Eyebrows: Strictly no decorative pill badges, rounded capsule tags, or eyebrow labels above headings—keep hierarchy raw and editorial using typography, spacing, and sharp rectangular elements.

# **7\. 4-Day Build & Launch Plan**

| Day | Focus Area | Core Deliverables & Milestones |
| :---- | :---- | :---- |
| **Day 1** | *Riskiest Spike: Layout Engine* | Write pure `generateSpread()` PRNG engine. Construct 3 editorial style presets and source authentic tape/paper assets. Validate against 6 test photos until print quality is achieved. |
| **Day 2** | *Core Pipeline & Controls* | Integrate multi-image Drop Zone, browser WebP conversion, caption forms, and bind the 4 studio dials using Framer Motion micro-interactions. |
| **Day 3** | *Export Verification* | Finalize the canvas rendering pipeline. Rigorously stress-test 4:5 Carousel (ZIP) and 9:16 Story PNG generation across Chrome Android and iOS Safari. |
| **Day 4** | *Shelf Integration & Ship* | Wire IndexedDB persistence to populate "Your Shelf" on the home view. Polish empty and loading states. Dogfood 2–3 live weekend dumps personally, then deploy to production. |

# **8\. Success Metrics & V2 Graduation Criteria**

## **Anonymous Telemetry & Dogfooding Indicators**

* **Issue Completion Rate:** Ratio of visitors who complete image selection and reach the Compose Studio.  
* **Shuffle Engagement:** Mean count of shuffle iterations triggered per session (validating the interactive dynamic).  
* **Export Rate:** Percentage of composed spreads successfully saved to local device as a Carousel or Story asset.  
* **Retention Pattern:** Rate of client instances creating a secondary issue within a 7-day trailing window.

## **Graduation Trigger to V2 (Friends Mode)**

Promote to V2 upon observing steady solo exports and recurring user demand for group input (*"How do I send this to friends to add their photos?"*). V2 transition entails provisioning Supabase tables (`issues`, `drops`), cloud asset storage, and signing administrative edit privileges via lightweight URL tokens (?key=).