# BriefReady — Implementation and Design Plan

## Product and implementation

BriefReady converts an untrusted client request into a reviewable project brief. The frontend will preserve the original input exactly, show confirmed requirements with quotes verified against that input, distinguish ambiguity and missing decisions from confirmed facts, label proposed deliverables, and surface practical client questions and scope cautions. Validate request text at 20–12,000 characters before submission and present clear actionable errors.

Use a single Vite + React + TypeScript frontend and a same-origin Node/Express API in the managed Webdev project. The browser sends `POST /api/v1/generate` with `{ "request_text": string }`; the server validates the request, calls Gemini using the server-only `GEMINI_API_KEY` and `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), validates the structured result, restores the exact `original_request`, and rejects any confirmed requirement whose `source_quote` is not a literal substring of the source. Never expose credentials in frontend code or responses. No database, sign-in, or persistence of client requests is needed. Add an unauthenticated `/health` endpoint for readiness.

Primary project areas: `src/` for the accessible responsive React workspace and typed UI components; `server/` for request validation, Gemini integration, schema validation, and HTTP routes; `public/` for the route manifest and app icon; root `Dockerfile` for the managed production container; and `tests/` for request/response contract and source-quote safeguards. Keep production start and local development scripts explicit and compatible with the managed runtime `PORT`.

## Approved design — Paper Atelier

- **Design movement:** Warm editorial publishing, expressed as a contemporary client memo rather than a generic AI dashboard.
- **Core principles:** Calm hierarchy; visible evidence; warm, tactile paper surfaces; clear distinction between facts and proposals.
- **Color philosophy:** Parchment and warm ivory support long reading; deep terracotta anchors navigation and primary actions; ink and muted clay keep dense brief data legible. Use restrained amber for priority and status markers.
- **Layout paradigm:** A notebook-like two-column workbench on wide screens: compact request composition rail beside an expansive brief sheet. Stack into a single reading flow on mobile, with no horizontal overflow.
- **Signature elements:** A small terracotta seal/monogram; fine paper rules and clipped label chips; editorial section numbers and evidence quotations set off like margin annotations.
- **Interaction philosophy:** One clear “Build the brief” action; local character counter and inline validation; preserve the request text; provide reset and copy/export-friendly result presentation; keep the generation state visible and prevent duplicate submissions.
- **Animation:** Short, reduced-motion-aware transitions for status and result entry only; no decorative looping movement.
- **Typography:** Lora for editorial headings, paired with DM Sans for controls, body text, and data labels. Use resilient serif and sans-serif fallbacks.
- **Brand essence:** A careful brief editor for teams who need to turn a client’s words into grounded next steps; thoughtful, exacting, clear.
- **Brand voice:** Specific, calm, and candid. Example lines: “Start with the request. Leave assumptions out.” “Every confirmed requirement comes with its source.”
- **Wordmark and logo:** Bespoke `B` monogram formed like a folded page corner next to the “BriefReady” wordmark; implement as accessible inline SVG, not a default-text logo.
- **Signature brand color:** Deep terracotta `#753C2D`; supporting palette includes parchment `#F1E6D4`, warm paper `#FBF8F3`, ink `#2B2420`, and amber `#C69A45`.

## Serving and launch

Run one managed development command from the project root with Vite and the Express API in the same process on the configured primary Preview port. Use same-origin `/api/v1/generate` in the client to avoid CORS fragility. Configure a production container that installs dependencies, builds the static frontend, runs the Node server, and reports `/health` readiness; the Express container itself serves API routes and the SPA fallback, so no separate static/server route table is needed. Keep `/manus-routes.json` accurate for the single frontend route. Add `GEMINI_API_KEY` as a protected production runtime secret; do not commit it or bake it into the frontend. Keep the existing GitHub repository's source-of-truth and preserve its Python backend files alongside the documented, tested Node replacement used by the live project.
