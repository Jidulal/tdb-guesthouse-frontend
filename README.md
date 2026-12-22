# TDB Guest House Booking System

A responsive guest house reservation platform for devotees visiting temples under the Travancore Devaswom Board. The application provides a public accommodation marketplace and a separate administration portal for managing reservations and room inventory.

Developed using React, TypeScript and Tailwind CSS for the TDB AI-Lab frontend engineering assessment.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based frontend |
| TypeScript | Strict type checking |
| Vite | Development server and production build |
| Tailwind CSS 3 | Responsive interface styling |
| Vitest | Automated unit tests |
| Web Crypto API | Password derivation and unique identifiers |
| Browser History API | Shareable filters and navigation |
| In-memory mock API | Reservation, inventory and authentication operations |

## Features

### Devotee Portal

- Browse rooms across Sannidhanam, Pamba and Nilakkal guest houses.
- Search, filter and sort accommodation by availability and price.
- View room photographs, facilities, nightly rates and illustrative temple distances.
- Book with or without a registered account.
- Register, sign in, update profile name and sign out.
- Enter name, mobile number, email address and room quantity during checkout.
- Apply promotional codes and select UPI, card or payment at the guest house.
- Request wheelchair assistance and an optional next-morning wake-up time in IST.
- View and cancel reservations using a mobile number.
- Receive in-app notifications when signed in.
- Share guest house and date filters through links or WhatsApp.
- Switch between English and Malayalam (partial translation coverage).
- Enjoy bundled instrumental ambience with a floating mute/unmute control.

### Administration Portal

- Separate administrator login and dashboard.
- Overview of reservations and room availability.
- Guest house information and date-wise inventory management.
- Search and filter bookings by status.
- Paginated booking and inventory tables with selectable page sizes.
- View wheelchair assistance and wake-up requests.
- Cancel eligible reservations and configure mock network failures.

## Getting Started

### Prerequisites

- Node.js 20 or later recommended.
- npm and a modern web browser.
- Localhost or HTTPS for Web Crypto support.

### Installation

Extract the project archive or clone your submitted repository, then open the directory containing `package.json`.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

| Route | Description |
| --- | --- |
| `/` | Public devotee portal |
| `/?house=pamba&date=YYYY-MM-DD` | Shareable room filters; use a date within the seeded seven-night window |
| `/room?house=all&date=YYYY-MM-DD&room=ROOM_ID` | Room details and checkout |
| `/admin` | Separate administration portal |

Login and registration are account views within the public portal. The administration route is not linked from the public navigation.

### Local Administrator Access

| Field | Value |
| --- | --- |
| Email | `admin@tdb.local` |
| Password | `TdbAdmin123!` |

These are public local-development credentials, not secure production credentials.

### Commands

```bash
npm run dev     # Start development server
npm test        # Run Vitest tests
npm run build   # Type-check and build for production
```

## Project Structure

```text
.
├── public/
│   ├── audio/                 # Bundled instrumental ambience
│   └── rooms/                 # Local room image fallbacks
├── src/
│   ├── main.tsx               # Guest portal, checkout and admin interface
│   ├── AuthPage.tsx           # Login and registration interface
│   ├── authApi.ts             # Account and session operations
│   ├── api.ts                 # Typed mock API and inventory rules
│   ├── extras.tsx             # Shared UI, pagination and audio controls
│   ├── safety.ts              # Latest-request protection
│   ├── api.test.ts            # Booking and cancellation tests
│   ├── safety.test.ts         # Out-of-order response test
│   └── style.css              # Tailwind directives and custom styles
├── .github/
│   └── pull_request_template.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Mock API Reference

The application deliberately has no real backend. Asynchronous TypeScript functions simulate network latency of 200–1500 ms and a configurable failure rate of 20% by default. Three guest houses are seeded with three room categories for seven nights, including sold-out rooms and expired check-in times.

| Function | Description |
| --- | --- |
| `getGuestHouses()` | List guest houses |
| `getRooms(house, date)` | Retrieve room inventory; use `all` for all houses |
| `createBooking(request)` | Validate and reserve rooms using an idempotency key |
| `getBookings(phone)` | Retrieve bookings by mobile number |
| `cancelBooking(id)` | Cancel an eligible booking and restore inventory |
| `configure(rate, networkDelay)` | Set failure probability (0–1) and enable/disable latency |
| `adminData()` | Read a snapshot of inventory and reservations |
| `setAvailability(id, count)` | Update available inventory within capacity |
| `price(room)` / `quote(room, count, promo)` | Calculate room rates and discounted total |
| `register(input)` | Register a devotee and return a session |
| `login(input)` | Authenticate a registered devotee |
| `updateProfile(token, profile)` | Update profile name |
| `logout(token)` | End an account session |

### Sample API Usage

The following TypeScript examples assume a file at the project root and execution in a browser module. Adjust imports to `./api` and `./authApi` when working inside `src/`.

```ts
import * as api from './src/api';
import * as auth from './src/authApi';

// Disable simulated failures and latency for this example only.
api.configure(0, false);

const session = await auth.register({
  name: 'Anu Nair',
  email: 'anu@example.com',
  phone: '9876543210',
  password: 'Example123!'
});

const houses = await api.getGuestHouses();
const rooms = await api.getRooms('all', api.dates[1]);
const room = rooms.find(r => r.remaining >= 2 && !api.expired(r));
if (!room) throw new Error('No available rooms');

const request: api.Request = {
  roomId: room.id,
  ...session.profile,
  count: 2,
  key: crypto.randomUUID(),
  promo: 'TEMPLE10',
  payment: 'arrival',
  wheelchair: true,
  wakeTime: '04:30'
};

const booking = await api.createBooking(request);
const reservations = await api.getBookings(session.profile.phone);
await api.cancelBooking(booking.id);

await auth.updateProfile(session.token, {
  ...session.profile,
  name: 'Anu K Nair'
});
auth.logout(session.token);
```

To sign in again during the same application lifetime:

```ts
const session = await auth.login({
  email: 'anu@example.com',
  password: 'Example123!'
});
```

### Handling Network Failures

```ts
api.configure(0.2, true);

// Retain this request object across retries of the same booking.
try {
  const booking = await api.createBooking(request);
  console.log(booking.id);
} catch (error) {
  console.error(error);
  // Preserve form values and allow the user to retry with request.key unchanged.
}
```

These are local functions, not HTTP endpoints. A future backend could expose equivalent REST endpoints such as `POST /api/auth/register`, `GET /api/rooms`, `POST /api/bookings` and `POST /api/bookings/:id/cancel`.

## Assessment Requirements

| Problem | Implementation approach |
| --- | --- |
| P1 – Room List and Booking Form | Typed room inventory, input validation, loading/error/empty states and availability updates |
| P2 – Shareable Filters | URL query parameters, browser history and latest-request protection |
| P3 – Safe Submit | Disabled submit, synchronous ref lock, stable idempotency key and retained form values |
| P4 – My Bookings and Cancellation | Phone-based lookup, confirmation, optimistic status update, rollback and IST formatting |
| P5 – Accessibility and Malayalam | Labeled controls, keyboard-oriented forms and remembered language preference; full localization and WCAG verification pending |

### P2: Shareable Filters

All guest houses are displayed by default. Optional house and date filters are represented in the URL. Browser back navigation restores the previous selection. A latest-request gate prevents an earlier asynchronous response from replacing the current room list, loading state or error state.

### P3: Safe Submit

The booking form prevents concurrent submissions using a synchronous ref lock and a disabled button. The same idempotency key is retained when retrying identical booking details. The mock API checks for an existing key before validating or decrementing inventory. This handles a response lost after a reservation has already been created. Changing checkout details creates a new logical attempt; keys do not survive reloads.

### P4: Cancellation

The interface optimistically marks a booking as cancelled and restores its previous state if the API fails. The API releases inventory once and rejects cancellations after check-in. Dates and times are intended to use Asia/Kolkata formatting.

## Testing

Run `npm test` to execute the included Vitest suite.

| Test file | Coverage |
| --- | --- |
| `src/api.test.ts` | Inventory decrement, excessive quantity, invalid phone, idempotent retry, concurrent duplicate requests, lost response and cancellation |
| `src/safety.test.ts` | Older response cannot overwrite a newer result or completion state |

For deterministic API tests use `configure(0, false)`. Use `configure(1, false)` to simulate a lost booking response, then restore the failure rate and retry the same key.

Manual verification should cover browser back navigation, shared URLs, rapid filter switching, actual double-click submission, form retention after failure, cancellation rollback, keyboard-only checkout, screen reader announcements and language switching. Build and test execution have not been independently verified for this archive.

## Assumptions and Trade-offs

- Each reservation covers one night; room availability is seeded for the current IST date and following six nights.
- Phone numbers use a ten-digit format. Email is required for checkout.
- The sample promo code `TEMPLE10` applies a 10% discount.
- Wake-up time refers to the morning after the booked night in IST.
- Profile email and phone are fixed after registration to preserve booking ownership.
- Account credentials are salted and derived using PBKDF2; authentication and authorization remain client-side.
- Room photographs, facilities, prices and temple distances are illustrative and require property verification before deployment.
- Payments, wake-up calls, wheelchair allocation and external notifications are not connected to real services.
- Bookings, inventory, accounts and tokens reset on refresh; separate tabs do not synchronize. Language and music preferences use local storage.
- Browser autoplay policies may require interaction before background audio begins.
- Full Malayalam coverage and WCAG 2.2 AA conformance have not been verified.

## Git and Pull Request Workflow

The assessment requires five sequential feature branches, reviewed pull requests and merges into `main`. The distributed archive is a combined implementation, not evidence that this workflow has been completed.

| Problem | Suggested branch | Pull request |
| --- | --- | --- |
| P1 | `feature/p1-room-list` | Pending actual link |
| P2 | `feature/p2-shareable-filters` | Pending actual link |
| P3 | `feature/p3-safe-submit` | Pending actual link |
| P4 | `feature/p4-my-bookings` | Pending actual link |
| P5 | `feature/p5-accessibility-i18n` | Pending actual link |

Each PR should document the problem, assumptions, decisions and trade-offs, and how to test. Address at least one line-specific review comment before merging. Pull the latest `main` before starting the next problem. Replace the pending entries above with actual PR links before submission.

## Production Considerations

Before public deployment, introduce a secure backend, durable database, server-side authorization, verified payment integration, authenticated booking lookup, persistent idempotency records, notification delivery and operational monitoring. Do not use the local administrator credentials or client-side session checks as production security controls.
