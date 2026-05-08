# 🌧️ RainCheck - Rainwater Harvesting System Analyzer

**RainCheck** is an intelligent web application that helps users design and implement rainwater harvesting (RWH) systems by providing feasibility analysis, financial projections, and personalized implementation plans.

## 🎯 Features

- **Phase 1: Analysis** - Comprehensive feasibility analysis with AI insights
  - Geospatial analysis and rainfall data integration
  - Financial modeling and ROI calculations
  - Environmental impact assessment
  - AI-powered recommendations
  - PDF report generation

- **Phase 2: Planning** - Personalized implementation roadmap
  - Tank recommendations
  - Cost breakdown and budgeting
  - Government subsidy eligibility
  - Vendor recommendations
  - Implementation timeline
  - PDF plan generation

- **Landing Page** - Project showcase and entry point
  - Problem statement
  - Features and capabilities
  - Case studies and impact metrics
  - Call-to-action for analysis

## 🏗️ Project Structure

```
RainCheck/
├── apps/
│   ├── backend/              # Express.js API server
│   │   ├── src/
│   │   │   ├── index.ts      # Express app setup
│   │   │   ├── routes/       # API routes
│   │   │   └── templates/    # HTML templates for PDF generation
│   │   └── package.json
│   │
│   └── frontend/             # Next.js 16 application
│       ├── src/
│       │   ├── app/
│       │   │   ├── page.tsx              # Landing page
│       │   │   ├── analysis/             # Analysis phase
│       │   │   │   ├── page.tsx
│       │   │   │   ├── components/       # All analysis components
│       │   │   │   ├── context/          # FeasibilityContext with state management
│       │   │   │   ├── hooks/            # Custom hooks
│       │   │   │   ├── lib/              # Feasibility calculations, AI integration
│       │   │   │   ├── services/         # PDF generation
│       │   │   │   ├── ui/               # UI components
│       │   │   │   └── mock/             # Mock data
│       │   │   │
│       │   │   └── planning/             # Planning phase
│       │   │       ├── page.tsx
│       │   │       ├── components/       # Planning components
│       │   │       ├── services/         # Plan generation, PDF generation
│       │   │       └── types/
│       │   │
│       │   ├── components/   # Shared components
│       │   ├── lib/          # Shared utilities
│       │   └── hooks/        # Shared hooks
│       │
│       ├── next.config.ts    # API route rewrites
│       ├── tailwind.config.ts
│       └── package.json
│
├── packages/
│   ├── tsconfig/             # Shared TypeScript configs
│   └── types/                # Shared TypeScript types
│
├── pnpm-workspace.yaml       # Monorepo configuration
├── turbo.json                # Build orchestration
├── .env.local.example        # Environment variables template
└── Readme.md                 # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Google Chrome or modern browser

### 1. Clone and Setup

```bash
# Clone repository
git clone https://github.com/priyanshukumarsinha/RainCheck.git
cd RainCheck

# Install dependencies
pnpm install
```

### 2. Environment Configuration

Create `.env.local` files in both apps:

**`apps/frontend/.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

**`apps/backend/.env.local`:**
```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 3. Start Development Servers

**Terminal 1: Backend**
```bash
cd apps/backend
pnpm install
pnpm run dev
# Server runs on http://localhost:4000
```

**Terminal 2: Frontend**
```bash
cd apps/frontend
pnpm install
pnpm run dev
# Frontend runs on http://localhost:3000
```

### 4. Access the Application

Open **http://localhost:3000** in your browser.

## 📱 Application Flow

### User Journey

```
Landing Page (/)
    ↓
["Start Analysis" button]
    ↓
Analysis Phase (/analysis)
  - Enter project parameters
  - AI generates feasibility report
  - Download report PDF
    ↓
["Proceed to Planning" button]
    ↓
Planning Phase (/planning)
  - Set preferences
  - AI generates implementation plan
  - Download plan PDF
  - View vendors and timeline
```

### State Management

- **Analysis Phase**: FeasibilityProvider (React Context)
  - State saved to localStorage (24-hour expiry)
  - Window global for cross-component communication

- **Planning Phase**: Manual state management
  - Loads analysis data from localStorage
  - Maintains plan data during session
  - Exports to PDF/HTML

## 🔌 API Reference

### POST /api/report
Generate HTML report from data payload.

**Request:**
```json
{
  "summary": { "city": "Delhi", "roofArea_m2": 120, ... },
  "financials": { "installationCost_INR": 36000, ... },
  "environmentalImpact": { "co2Saved_tons_perYear": 9.12, ... },
  "aiGeneratedInsights": { "verdict": "High Feasibility", ... }
}
```

**Response:** HTML document (can be printed/saved as PDF)

### GET /api/report/test
Test endpoint to verify API connectivity.

**Response:**
```json
{
  "status": "✅ Report API is working"
}
```

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** - React framework with server-side rendering
- **React 19** - Core UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **Leaflet** - Interactive maps
- **Google Gemini API** - AI insights and recommendations
- **html2canvas** - Screenshot for PDF generation
- **jsPDF** - PDF generation

### Backend
- **Express.js** - HTTP server
- **TypeScript** - Type safety
- **Cors** - Cross-origin resource sharing
- **dotenv** - Environment management

### Infrastructure
- **pnpm** - Package management
- **Turborepo** - Build orchestration
- **Monorepo** - Shared packages and configurations

## 📊 Key Components

### Analysis Phase

**LocationAndMapSection**
- Geolocation detection
- Interactive map with polygon drawing
- Rainfall data retrieval

**ConsumptionDetailsSection**
- Household consumption input
- Tank size recommendations
- Cost parameters

**AutoInsightsSection**
- AI-generated insights
- Real-time analysis
- Recommendations

**ResultsSection**
- Summary report
- Financial analysis charts
- Environmental impact metrics
- PDF download button
- "Proceed to Planning" button

### Planning Phase

**UserPreferenceForm**
- Budget constraints
- Timeline preferences
- Material selections

**TankRecommendationCard**
- Specifications
- Material options
- Cost estimates

**TimelineAndTasksBoard**
- Implementation schedule
- Task tracking
- Phase management

**DownloadPlanPDF**
- PDF generation
- Print-friendly format

## 🔐 Environment Variables

### Frontend
```env
NEXT_PUBLIC_API_URL           # Backend API URL (default: http://localhost:4000)
NEXT_PUBLIC_GEMINI_API_KEY    # Google Gemini API key for AI features
```

### Backend
```env
PORT                          # Server port (default: 4000)
NODE_ENV                      # Environment (development/production)
CORS_ORIGIN                   # Frontend URL for CORS
```

## 📦 Build & Deployment

### Development Build
```bash
pnpm run dev
```

### Production Build
```bash
# Build both apps
pnpm run build

# Start services
cd apps/backend && pnpm start
cd apps/frontend && pnpm start
```

## 🧪 Testing

```bash
# Run frontend lint
cd apps/frontend && pnpm run lint

# Run backend tests (if available)
cd apps/backend && pnpm test
```

## 🐛 Troubleshooting

### Backend Connection Issues
- Ensure backend is running on port 4000
- Check Next.js rewrites in `apps/frontend/next.config.ts`
- Verify CORS configuration in backend

### State Not Persisting
- Check localStorage is enabled in browser
- Verify state manager initialization
- Check browser console for errors

### PDF Generation Issues
- Ensure backend template exists at `apps/backend/src/templates/reportTemplate.html`
- Check backend logs for template errors
- Verify data format when sending to API

## 📝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Open pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

## 🎉 Acknowledgments

- Built with Next.js and Express.js
- Powered by Google Gemini AI
- Inspired by sustainable water management practices
- Traditional and modern water harvesting techniques
