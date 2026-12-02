# NeuLife Premium Product Experience

## Goal
Upgrade the existing NeuLife platform into a cohesive, premium health-tech experience without replacing the project or changing its AI, authentication, health calculations, privacy model, QR security, or admin permissions.

## Work
1. **Design foundation:** Replace the inconsistent page styling with a shared midnight, indigo, violet, and medical-cyan system based on semantic HSL theme tokens. Support balanced light and dark themes, readable Manrope typography, accessible status colors, restrained motion, and reduced-motion preferences.
2. **Public pages and sign-in:** Rework the homepage around “Your Health. Understood Better.”, clear paths to the real product, four existing feature areas, and accurate privacy and AI guidance. Remove unverifiable statistics or partnership claims. Keep the founders text-only and preserve the required NeuLife footer credit.
3. **App navigation and core screens:** Give the authenticated layout, Dashboard, Health Assistant, Health Check, Health Card, Reports, Wellness, Settings, and Admin a consistent visual language and mobile-friendly navigation. Keep existing controls, routes, role checks, and user data access intact.
4. **Health workflows:** Refine the chat and voice presentation while retaining real AI responses, streaming, language selection, and manual review before voice text is sent. Improve the body-map, readings, and triage presentation without changing triage categories or clinical logic. Label the current completeness score as information coverage, not clinical confidence. Preserve QR token generation, revocation, and read-only sharing.
5. **Reports and trust:** Present existing assessments and health events with date filtering and clear summaries. Replace the current text-file download with a genuine PDF report using existing user data; do not create duplicate database tables or migrate existing local records. Keep wellness scores tied to the questionnaire, not fabricated measurements.
6. **Quality checks:** Verify every route, key controls, authentication and admin gating, QR sharing, theme switching, translated text wrapping, keyboard access, and browser console. Check desktop, tablet, and phone widths, including reduced motion.

## Technical details
- Use the current React, TypeScript, Tailwind, shadcn/ui, and Framer Motion stack; update shared tokens and components before page styling.
- Self-host the selected font and use project-managed visual assets rather than hotlinked images. Do not add founder portraits.
- Preserve the 13 configured Indian languages and existing backend/RLS rules. Make no schema or permission changes for the visual redesign.
- Chat history stays in the active session unless the user chooses account-level persistence; do not store medical conversations in a new location without that choice.
- Implement the real PDF export from existing assessment/history sources without changing or deleting settled records.