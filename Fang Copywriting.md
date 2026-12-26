# **UI Copywriting — Solo Digital Zine Maker (V1)**

**Voice:** Plain, tactile, zero fluff. Sounds like a friend handing you a printed magazine—never a SaaS pitch.

# **Design & Copy Guardrails**

* **Real Actions:** Short sentences built around concrete verbs (*drop, shuffle, stamp, print, save*).  
* **Zero SaaS Tropes:** Explicit ban on filler (*seamless, elevate, unleash, curated, effortless*).  
* **Radical Clarity:** State mechanics plainly (*runs in your browser, no account, 30 seconds*).  
* **No Pills or Eyebrows:** Zero decorative pill badges, rounded tags, or eyebrow labels anywhere in the UI.  
* Zero Pills or Eyebrows: No decorative eyebrow labels, status pills, or rounded badge tags anywhere in the UI.

# **Screen 1: The Zine Desk (Home & Library)**

| UI Component | String / Copy Payload | Notes |
| :---- | :---- | :---- |
| **Headline** | Turn your camera roll into an issue. | Display style, tight leading |
| **Subhead** | Drop 3 to 8 photos. Hit shuffle until it feels right. No login. Nothing leaves your phone. | Plain statement of mechanics |
| **Primary CTA** | Start Issue \#01 | Main entry action button |
| **Footnote Microcopy** | Free · Runs in your browser · Under 60 seconds | Centered below primary CTA |
| **Shelf Heading** | Your Shelf | Section divider for repeat visits |
| **Shelf Subtext** | Saved right here in this browser. | LocalStorage reassurance |
| **Empty State** | Nothing printed yet. Your past dumps will line up here. | Displayed on zero state |
| **Issue Card Meta** | ISSUE \#01 · DEC 25 · 6 PHOTOS | Sub-label on saved thumbnails |

| UI Component | String / Copy Payload | Notes |
| :---- | :---- | :---- |
| Headline | Turn your camera roll into an issue. | Display style, tight leading |
| Subhead | Drop 3 to 8 photos. Hit shuffle until it feels right. No login. Nothing leaves your phone. | Plain statement of mechanics |
| Primary CTA | Start Issue \#01 | Main entry action button |
| Footnote Microcopy | Free · Runs in your browser · Under 60 seconds | Centered below primary CTA |
| Shelf Heading | Your Shelf | Section divider for repeat visits |
| Shelf Subtext | Saved right here in this browser. | LocalStorage reassurance |
| Empty State | Nothing printed yet. Your past dumps will line up here. | Displayed on zero state |
| Issue Card Meta | ISSUE \#01 · DEC 25 · 6 PHOTOS | Sub-label on saved thumbnails |

# **Screen 2: The Drop Zone (Media Ingestion)**

| UI Component | String / Copy Payload | Notes |
| :---- | :---- | :---- |
| **Screen Header** | Drop your roll | Top navigation title |
| **Header Subtext** | Pick 3 to 8 photos. Messy works best. | Input instruction |
| **Drop Target (Idle)** | Tap to pick photos (or drag them right here)3–8 photos · JPG, PNG, WebP | Central upload target with format hint |
| **Processing State** | Prepping your photos… | Client-side compression loader |
| **Title Input Field** | Label: **Issue name**Placeholder: `Sunday dump, Goa trip, late night tea…` | Single-line editable |
| **Date Input Field** | Label: **Date**Default Value: `25.12.26` | DD.MM.YY auto-format |
| **Per-Photo Caption** | Placeholder: `Add a line, a lyric, or leave it blank` | Attached to photo row |
| **Action CTA (Disabled)** | Add 3 photos to start | Triggers while count \< 3 |
| **Action CTA (Active)** | Compose Issue → | Ready state trigger |

# **Screen 3: The Compose Studio (Layout Engine)**

| UI Component | String / Copy Payload | Notes |
| :---- | :---- | :---- |
| **Top Nav Controls** | Left: `← Photos` · Center: *\[Editable Title\]* · Right: `Export` | Top status bar |
| **Layout Switcher** | Segment: `Spread` \| `Slides` | Plain underlined text switch (no pill)Plain text toggle |
| **First-Run Hint** | Hit shuffle. Stop when it hits. | Fades out after first cycle |
| **Dock Tool: Shuffle** | Label: **Shuffle**Micro-hint: *Don't like it? Tap again.* | Primary generative loop |
| **Dock Tool: Style** | Options: `Paper Archive` · `Cut & Tape` · `Minimal Print` | Layout aesthetic preset |
| **Dock Tool: Texture** | Options: `Matte` · `Grain` · `Wrinkled` | Surface overlay toggle |
| **Dock Tool: Chaos** | Options: `Neat` · `Scattered` · `Scrapbook` | Grid adherence slider |
| **Popover: Caption** | Placeholder: `Say something about this shot…` | Inline photo inspector |
| **Popover: Actions** | Buttons: `Swap photo` · `Remove` | Image-level actions |

# **Screen 4: The Export Modal (Output Generator)**

| UI Component | String / Copy Payload | Notes |
| :---- | :---- | :---- |
| **Modal Header** | Ready to print? | Sheet title |
| **Format Tab 1** | 4:5 Carousel (For IG posts) | Multi-slide packaging |
| **Format Tab 2** | 9:16 Story (For IG & WhatsApp) | Single-vertical view |
| **Corner Stamp Preview** | `ISSUE #01 · 25.12.26` | Real-time watermark review |
| **CTA (Carousel)** | Download slides (ZIP) | Direct zip archive download |
| **CTA (Story)** | Download Story card | Single canvas render |
| **Rendering State** | Printing your issue… | Canvas processing stage |
| **Success Banner** | Saved to your phone. Go post it. | Download complete prompt |
| **Dismiss Action** | `Keep shuffling` · `Start a new issue` | Secondary action group |

# **Supporting States & System Feedback**

## **Shelf Management Sheet**

Triggered by long-press or settings menu on a saved issue thumbnail:

* **Action 1:** Open in Studio  
* **Action 2:** Export again  
* **Action 3 (Destructive):** Delete from device

## **Delete Confirmation Dialogue**

* **Title:** Remove this issue from your browser?  
* **Body:** Can't undo this.  
* **Confirm Button:** Delete  
* **Cancel Button:** Keep it

## **Error & Edge Feedback Toasts**

* **Under Minimum Count:** Grab at least 3 photos so it looks like a real spread.  
* **Over Maximum Count:** 8 max per issue. Pick your favorites.  
* **Unsupported File Type:** Images only — JPG, PNG, or WebP.  
* **Canvas / Export Failure:** Print jammed. Give it one more tap.

