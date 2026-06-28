# Earnest Insurance

A modern UAE motor insurance brokerage platform built with Next.js 14, featuring a full quote-to-bind workflow, AI-assisted underwriting (simulated), document management, and an agent dashboard.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animation:** Framer Motion 11
- **Email:** Resend API (`/api/send-email`)
- **PDF:** `/api/merge-pdf`

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── merge-pdf/route.ts    # PDF merging endpoint
│   │   └── send-email/route.ts    # Resend email endpoint
│   ├── dashboard/
│   │   ├── ai-assistant/page.tsx # AI underwriting assistant (simulated)
│   │   ├── calendar/page.tsx     # Calendar view
│   │   ├── documents/page.tsx    # Document management
│   │   ├── get-quotation/page.tsx # Motor insurance quote flow
│   │   ├── inquiries/page.tsx    # Client inquiries
│   │   ├── layout.tsx            # Dashboard layout (sidebar, nav)
│   │   ├── messages/page.tsx     # Messaging
│   │   ├── page.tsx              # Agent dashboard home
│   │   ├── quotes/page.tsx      # Quote management
│   │   ├── settings/page.tsx    # Settings
│   │   └── upload/page.tsx       # Document upload
│   ├── globals.css               # Global styles + brand colors
│   ├── layout.tsx                # Root layout
│   ├── login/page.tsx            # Login (client 2FA OTP email, agent restricted)
│   └── page.tsx                  # Landing page
├── lib/
│   ├── mockData.ts               # Mock data for demo
│   ├── ocr.tsx                   # OCR component (document scanning)
│   ├── quote.ts                  # Quote calculation logic
│   ├── store.tsx                 # Global state management (Context API)
│   ├── types.ts                  # TypeScript type definitions
│   └── utils.ts                  # Utility functions
└── public/
    ├── logo.png                  # Full logo
    └── logo-small.png            # Compact logo
```

## Brand

- **Blue:** `#0A3D91`
- **Red:** `#D62828`
- Gradient mesh background

## Key Features

### Motor Insurance Flow
`type → coverage (comprehensive/third-party) → documents → 3 questions (financing, claims, premium) → AI → review → agent`

### Authentication
- **Client:** 2FA via email OTP
- **Agent:** Restricted login (always assigned to Sarah Chen)

### Dashboard
- Pulsing tracker for quote progress
- Auto-generated messages at each stage
- All visible KPIs computed from real app state (no hardcoded numbers)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create a `.env.local` file:

```
RESEND_API_KEY=your_resend_key
```

> **Note:** Email API only works with `onboarding@resend.dev` in demo mode.

## AI Features

AI features (OCR, underwriting assistant) are **simulated** using keyword matching and `setTimeout` — no actual LLM is loaded. This is a demo/mock website.

## License

Proprietary — Earnest Insurance