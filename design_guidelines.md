# FLUXO Design Guidelines - Bilingual Social Commerce Platform

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern SaaS platforms like Linear (clean typography), Notion (intuitive layouts), and Stripe (premium aesthetic) combined with futuristic AI-first interfaces.

## Core Design Principles
- **Futuristic & AI-Heavy**: Modern, tech-forward aesthetic with subtle AI-themed elements
- **Premium SaaS-Grade**: Polished, professional interface worthy of enterprise tools
- **Bilingual Excellence**: Seamless Arabic/English experience with perfect RTL/LTR support

---

## Typography

**Primary Font**: Inter or DM Sans (via Google Fonts CDN)
**Secondary Font**: Arabic-optimized font like Cairo or Tajawal (via Google Fonts CDN)

**Hierarchy**:
- Hero Headlines: 4xl-6xl (64-72px), font-bold
- Section Headers: 2xl-3xl (36-48px), font-semibold
- Dashboard Titles: xl-2xl (24-32px), font-semibold
- Body Text: base-lg (16-18px), font-normal
- Captions/Labels: sm-base (14-16px), font-medium

---

## Layout System

**Spacing Units**: Use Tailwind spacing of 4, 6, 8, 12, 16, 24 (p-4, m-6, gap-8, py-12, px-16, mt-24)

**Container Widths**:
- Landing page hero: Full-width with max-w-7xl inner content
- Dashboard: Full-width with sidebar, main content max-w-full
- Forms/Modals: max-w-2xl centered

**RTL/LTR Support**:
- All layouts must flip completely for Arabic (RTL)
- Sidebar positioning: left (LTR) / right (RTL)
- Text alignment: left (LTR) / right (RTL)
- Icon positioning must reverse in RTL

---

## Landing Page Structure

**Hero Section** (90vh):
- Large hero background image: Futuristic tech/AI themed (abstract digital workspace, holographic interfaces, or modern office with screens)
- Overlay with subtle gradient for text readability
- Language switcher: Top-right corner (pill-shaped toggle "العربية | English")
- Bilingual headlines centered:
  - AR: "Fluxo — الذكاء الاصطناعي الذي يبيع من أجلك"
  - EN: "Fluxo — AI That Sells For You"
- Subtitle below (2xl, lighter weight)
- Primary CTA buttons with blurred backgrounds for contrast
- Trust indicators below CTAs (customer count, platform logos)

**Subsequent Sections** (6-8 total):
1. **Features Grid**: 3-column layout showcasing AI automation, reply management, analytics
2. **How It Works**: 3-step process with icons and descriptions
3. **Platform Integrations**: Visual showcase of Facebook, Instagram, Messenger logos
4. **AI Intelligence**: Demonstration of language detection and sentiment analysis
5. **Analytics Dashboard Preview**: Screenshot or mockup of dashboard
6. **Social Proof**: 2-column testimonials with customer photos
7. **Pricing Preview**: Simple comparison table (mention "MVP - No payment yet")
8. **Final CTA**: Centered call-to-action with signup form

---

## Dashboard Layout

**Sidebar Navigation** (280px width):
- Logo at top
- Main navigation items with icons (Heroicons via CDN):
  - Dashboard/Overview
  - Posts
  - Replies Bank (bilingual)
  - Keyword Engine
  - Inbox
  - Analytics
  - Settings
- Language toggle at bottom
- User profile section

**Main Content Area**:
- Top bar: Page title (2xl), breadcrumbs, action buttons
- Content cards with rounded corners (rounded-xl), subtle shadows
- Data tables: Striped rows, hover states, sortable headers
- Charts: Modern, clean visualizations using Chart.js or Recharts

**Key Sections**:
- **Posts View**: Card-based layout, 2-column grid on desktop
- **Reply Bank**: Table view with bilingual columns (Reply_AR, Reply_EN), keywords tags
- **Inbox**: Split view (conversation list + message thread)
- **Analytics**: 4-column stats cards, followed by charts (pipeline, sentiment, response time)

---

## Component Library

**Buttons**:
- Primary: Bold, solid, rounded-lg
- Secondary: Outlined, rounded-lg
- Ghost: Transparent hover states
- All buttons with smooth hover transitions

**Cards**:
- Rounded-xl borders
- Subtle shadow (shadow-sm to shadow-md)
- Padding: p-6 to p-8
- Hover lift effect (subtle transform)

**Forms**:
- Input fields: Rounded-lg, border, focus states with ring
- Labels: Above inputs, font-medium, text-sm
- Bilingual placeholder support
- Form groups with consistent spacing (space-y-4)

**Tables**:
- Clean, striped rows
- Sticky headers for long lists
- Action columns (right in LTR, left in RTL)
- Responsive: Stack on mobile

**Modals**:
- Centered, max-w-2xl
- Backdrop blur
- Slide-up animation on open
- Close button (top-right LTR, top-left RTL)

**Tags/Badges**:
- Rounded-full, small padding (px-3 py-1)
- Different semantic variants (success, warning, info)
- Used for keywords, statuses, categories

**Language Toggle**:
- Pill-shaped switcher
- Smooth slide animation between AR/EN
- Clear active state indication

---

## Animations

**Use Sparingly**:
- Hero section: Subtle fade-in on load
- Page transitions: Minimal fade between dashboard sections
- Button hovers: Gentle transform scale (1.02)
- Card hovers: Subtle lift (translateY -2px)
- Modal entrance: Slide-up with fade
- Loading states: Skeleton screens, not spinners

**Avoid**: Excessive parallax, distracting scroll animations, auto-playing elements

---

## Images

**Required Images**:
1. **Hero Background**: Futuristic AI/tech workspace (1920x1080 minimum)
2. **Dashboard Preview**: Mockup screenshot for landing page
3. **Feature Icons**: Use Heroicons library (no custom SVGs)
4. **Platform Logos**: Facebook, Instagram, Messenger (official logos via CDN/links)
5. **Testimonial Photos**: Professional headshots (placeholder: UI Faces or similar)

**Image Treatment**:
- Hero: Subtle overlay gradient for text contrast
- Dashboard screenshots: Subtle shadow, rounded corners
- All images: Optimized, responsive sizing

---

## Accessibility & RTL Compliance

- All text must support both Arabic and English fonts
- Complete layout mirroring for RTL
- Icons that indicate direction (arrows, chevrons) must flip in RTL
- Form inputs and tables must align correctly in both directions
- Keyboard navigation must work naturally in both text directions
- Color contrast ratios meeting WCAG standards

---

## Executive Summary

Create a futuristic, bilingual SaaS platform with:
- Clean, modern aesthetic inspired by Linear + Stripe
- Perfect RTL/LTR support throughout
- Landing page: 8 comprehensive sections with hero image
- Dashboard: Sidebar navigation + multi-section content area
- Premium feel with subtle animations
- Professional data visualization
- Fully functional bilingual UI switcher