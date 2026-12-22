# TDB Guest House Frontend
React 18, TypeScript, Tailwind CSS and Vite. Run `npm install`, `npm run dev`, `npm run build`, `npm test`.

Public portal `/`; administration `/admin` (not linked publicly). Local administrator credentials: `admin@tdb.local` / `TdbAdmin123!`. Client-side authentication is not a secure authorization boundary. Profile and language preferences use local storage. Booking and notification data are in memory and reset on reload; separate tabs do not synchronize. Payment choices do not collect money. Room photographs are illustrative remote images with local SVG fallback; temple distances are sample values.

Booking requires name, ten-digit phone and email; optional wheelchair assistance and next-morning IST wake-up preference are stored with the reservation. Staff can view both requests. Booking lists use five entries per page. Notifications cover successful booking and cancellation in the current session; no email, SMS or push delivery. Original synthesized instrumental ambience is bundled locally; browsers may block autoplay until interaction. Music can be muted. Malayalam coverage is partial.

Network failure defaults to 20%. API tests cover inventory, cancellation and idempotency. Full build and test verification requires installed dependencies. The archive is a combined implementation, not the five reviewed PRs required by the assessment.

### Admin interface update
Notifications are visible only to signed-in devotees and scoped by phone in the current session. Admin reservations support status/search filters, numbered pages and 5/10/20/50 rows per page.

### Inventory and audio controls
Inventory supports 5, 10, 20 or 50 rows per page, numbered navigation and filter resets. The devotee portal uses a floating speaker icon for mute/unmute; browser autoplay restrictions may require interaction. The preference is stored locally.

### P2 / P3
All houses remain the default; optional house and date filters are encoded in the URL. Copy and WhatsApp links share only those filters. The latest-request gate ignores stale results, errors and completion events. Booking uses a synchronous ref lock and a stable key for identical checkout details; the mock API checks the key before inventory validation. Failed responses preserve the form. Tests cover out-of-order responses, concurrent duplicate API calls and lost responses. Keys and bookings are in-memory; refresh is not a durable recovery mechanism. Changing checkout details constitutes a new attempt.
