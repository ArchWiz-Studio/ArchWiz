# Project Design Document: ARCHI-VIS

**Author(s):** [Your Name]  
**Date:** December 2, 2026  
**Status:** Draft

## 1. Overview & Goals

* **Summary:** ARCHI-VIS is an architectural visualization portfolio website designed to showcase exterior and interior 3D rendering work and attract freelance clients.
* **Target Audience / Users:** Freelance clients (architects, interior designers, real estate developers, and private homeowners) seeking high-end architectural visualization services.
* **Primary Goals:**
  * Present the studio's core visualization services (**Exterior**, **Interior**, **Makeover**, and **Plan**) clearly.
  * Showcase the top three signature works for both **Exterior** and **Interior** categories.
  * Highlight studio credentials and client details to build trust and convert visitors into inquiries.
* **Non-Goals (Out of Scope):**
  * E-commerce checkout or automated online payments.
  * Multi-user client login portals.

## 2. Page Layout & Section Structure (Wireframe Mapping)

The site follows a clean, structured vertical flow adapting the **Limestone (`#F2EFE9`)**, **Shadow Slate (`#111312`)**, and **Sunlit Teak (`#C89666`)** palette across the wireframe layout:

### Top Navigation Bar
* **Left:** `ARCHI-VIS` brand logo/mark.
* **Right:** 5 navigation links matching the core flow — **Home** (active bordered/outlined state), **Services**, **Exterior**, **Interior**, and **Contact** (may adjust or streamline links as needed during build).

### Section 1: Hero & Studio Metrics
* **Background:** Full-bleed architectural visualization canvas styled in the primary Limestone/warm architectural tone.
* **Left Column:**
  * Large uppercase headline block (`SPACES.`)
  * Subheadline bar (`Designed to be experienced.`)
  * 3-line introductory description explaining how ARCHI-VIS transforms architectural concepts into realistic spaces.
* **Bottom-Right Row (3 Blocks):**
  * Three info blocks highlighting key studio proof points (e.g., work delivered, client count/details, and studio experience).

### Section 2: Services (4-Column Split Band)
* **Layout:** Divided vertically into 4 equal columns separated by subtle vertical divider lines (`1px`).
* **Top-Right Spanning Header:** A bold horizontal section header spanning across columns 3 and 4 (`Services` / section title).
* **4 Vertical Service Pillars:** Each column features vertical/sideways-oriented text anchored toward the bottom of the column representing the four core offerings:
  1. **Exterior**
  2. **Interior**
  3. **Makeover**
  4. **Plan**

### Section 3: Exterior Showcase
* **Layout:** Asymmetric 2-part split layout.
* **Left Side:** Section heading block (`EXTERIOR`) paired with a brief intro/CTA.
* **Right Side (3 Vertical Cards):** Three tall vertical showcase panels displaying the **best three Exterior visualization works**.

### Section 4: Interior Showcase
* **Layout:** Asymmetric 2-part split layout mirroring the Exterior section for visual rhythm.
* **Left Side:** Section heading block (`INTERIOR`) paired with a brief intro/CTA.
* **Right Side (3 Vertical Cards):** Three tall vertical showcase panels displaying the **best three Interior visualization works**.

### Section 5: Contact (Footer / Closing Band)
* Direct freelance client inquiry section with contact details and a simple project inquiry form.

## 3. Visual Design System

### Color Palette (Adapted from Design Board)

| Role | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | Limestone | `#F2EFE9` | Primary page background and clean architectural surfaces |
| **Text / Dark Blocks** | Shadow Slate | `#111312` | Headlines, vertical service text, dark contrast blocks, and dividers |
| **Accent** | Sunlit Teak | `#C89666` | Active nav outline/accent, hover highlights, and primary action cues |

### Typography
* **Headings & Display Titles:** **Anton** (Uppercase) — bold, condensed architectural impact for main headlines, section titles, and sideways service labels.
* **Body Text & UI:** **Roboto** (Regular / Medium) — clean, readable typography for navigation, descriptions, and client/work metrics.

## 4. Motion & Animation Direction

* **Core Feel:** Modern, sleek, slow, and deliberate—every element moves smoothly with soft easing (no harsh snaps or fast bounces).
* **Hero Entrance:** Slow, staggered fade-and-rise for the main headline, subheadline, 3-line copy, and the 3 bottom-right studio info blocks.
* **4-Column Services Band:** Subtle vertical line draw-in for the column dividers, smooth reveal for the spanning header, and gentle hover expansion/highlight on each of the 4 sideways service columns (**Exterior**, **Interior**, **Makeover**, **Plan**).
* **Exterior & Interior Showcases:** Smooth scroll-triggered reveal for the section titles and staggered, slow upward glide + subtle image zoom on hover for each of the 3 vertical showcase cards.
* **Smooth Scrolling:** Silky momentum scrolling across the entire page so transitions between bands feel effortless.

## 5. Technical Stack (Open / TBD)

* **Frontend & Animation Options (To Be Decided):**
  * **Option A (Custom Code):** React / Next.js + Tailwind CSS + GSAP / Framer Motion + Lenis smooth scroll.
  * **Option B (Visual Builder):** Framer or Webflow with custom smooth scroll and slow cubic-bezier transitions.
* **Contact Handling:** Lightweight form-to-email integration (e.g., Formspree, Resend, or built-in builder form).

## 6. Open Questions to Confirm Next

1. **Contact Section Layout:** How do you want the **Contact** section at the bottom to look—a full-width form band, a split layout matching Exterior/Interior, or a modal/drawer triggered from the nav?
2. **Clicking the 3 Best Works:** When a client clicks one of the 3 vertical cards in **Exterior** or **Interior**, should it expand smoothly into a lightbox/modal gallery or open a separate project page?
3. **Tech Stack Choice:** Would you like to build this with custom code (e.g., React/Next.js + GSAP) or a visual tool like Framer/Webflow?