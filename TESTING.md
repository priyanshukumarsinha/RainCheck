# 🧪 RainCheck Testing Guide

## Setup for Testing

### 1. Environment Setup

Ensure both backend and frontend are running:

```bash
# Terminal 1: Backend
cd apps/backend
pnpm install
pnpm run dev
# Expected output: ✅ Server running at http://localhost:4000

# Terminal 2: Frontend  
cd apps/frontend
pnpm install
pnpm run dev
# Expected output: ▲ Next.js development server listening on http://localhost:3000
```

### 2. Browser Setup

- Open **http://localhost:3000**
- Open **Developer Console** (F12) to monitor logs
- Keep both terminal windows visible

## Test Scenarios

### ✅ Test 1: Landing Page → Analysis Navigation

**Steps:**
1. Observe landing page loads with hero section
2. Click **"Start Analysis"** button
3. Verify navigation to `/analysis`

**Expected Results:**
- ✓ Hero component displays correctly
- ✓ "Start Analysis" link points to `/analysis`
- ✓ Smooth navigation transition

**Console Checks:**
```
No errors in console
Navigation completed successfully
```

---

### ✅ Test 2: Analysis Input & Report Generation

**Steps:**
1. On analysis page, observe default input values
2. (Optional) Modify input parameters:
   - Roof Area: 150 m²
   - Annual Rainfall: 900 mm
   - Tank Size: 10000 L
   - Household Size: 5
3. Scroll down to find "Generate Report" button
4. Click to generate feasibility report

**Expected Results:**
- ✓ Input values display correctly
- ✓ Report generation starts
- ✓ Loading spinner appears
- ✓ Report section appears with:
  - Summary cards with metrics
  - AI verdict/insights
  - Charts (rainfall trend, savings)
  - Recommendations list
  - Download button

**Console Checks:**
```
Check for messages:
✅ Analysis state created
✅ Report generated successfully
✅ State saved to localStorage
```

**LocalStorage Verification:**
1. Open DevTools → Application → LocalStorage
2. Find key: `raincheck_analysis_state`
3. Verify structure contains: `id`, `timestamp`, `input`, `report`, `recommendations`

---

### ✅ Test 3: Download Analysis Report (PDF)

**Steps:**
1. On results section, click **"Download Report"** button
2. Wait for "Generating..." to complete

**Expected Results:**
- ✓ New browser tab opens with HTML report
- ✓ Report displays:
  - RainCheck logo/title
  - Summary metrics
  - Financial analysis
  - Environmental impact
  - Generated timestamp
- ✓ Print dialog appears (or can be triggered manually)
- ✓ Can save as PDF using browser print

**Console Checks:**
```
📤 Sending report to backend...
✅ Report generated successfully (from backend)
```

**API Verification:**
1. Check Network tab in DevTools
2. Request: `POST http://localhost:4000/api/report`
3. Response: 200 OK with HTML content

---

### ✅ Test 4: Navigation to Planning Phase

**Steps:**
1. Scroll to bottom of results section
2. Click **"Proceed to Planning →"** button
3. Observe navigation to `/planning`

**Expected Results:**
- ✓ Smooth navigation to planning page
- ✓ Planning page loads with "Implementation Plan" header
- ✓ User preferences form displays on left
- ✓ Planning components initialize

**Console Checks:**
```
✅ Analysis state transferred
Check that state data displays in planning components
```

**LocalStorage Verification:**
1. Should still have `raincheck_analysis_state` available
2. Planning page reads and displays analysis data

---

### ✅ Test 5: Planning Phase - Data Display

**Steps:**
1. On planning page, verify analysis data displays:
   - Roof area, annual rainfall, harvest quantity visible
   - Cost breakdown displayed
   - Feasibility status shown
2. Scroll through all sections

**Expected Results:**
- ✓ Analysis data loads from localStorage
- ✓ "Quick Facts" section shows analysis metrics
- ✓ "Investment & Returns" displays financial data
- ✓ All planning components visible

**Console Checks:**
```
Verify data properly transferred from analysis phase
No state loading errors
```

---

### ✅ Test 6: Planning - Generate Plan

**Steps:**
1. On planning page, fill in preferences:
   - Budget allocation (leave defaults or modify)
   - Timeline preference
   - Material selection
2. Click **"Generate Plan"** or similar button
3. Wait for loading to complete

**Expected Results:**
- ✓ Loading spinner appears
- ✓ Plan generates (may use mock data)
- ✓ Plan displays:
  - Timeline with phases
  - Tank recommendations
  - Cost breakdown
  - Subsidies info
  - Vendors list

**Console Checks:**
```
Check for plan generation logs
Verify no API errors
```

---

### ✅ Test 7: Download Planning PDF

**Steps:**
1. On planning page, locate **"Download Plan"** button
2. Click to generate PDF
3. Wait for generation

**Expected Results:**
- ✓ New tab opens with planning report
- ✓ Report displays:
  - Implementation Plan title
  - Quick facts from analysis
  - Investment & returns
  - Timeline and phases
  - Tank specifications
  - Cost breakdown
- ✓ Print dialog available

**Console Checks:**
```
📤 Generating planning PDF...
✅ Planning PDF generated successfully
```

---

### ✅ Test 8: State Persistence Across Sessions

**Steps:**
1. Complete analysis and go to planning
2. Refresh the page (Ctrl+R or Cmd+R)
3. Verify planning data still displays

**Expected Results:**
- ✓ Planning page reloads without errors
- ✓ Analysis data still visible in planning components
- ✓ State persists from localStorage

**Console Checks:**
```
No state-loading errors
Data displays correctly after refresh
```

---

### ✅ Test 9: Full Flow End-to-End

**Steps:**
1. Start from landing page (/)
2. Click "Start Analysis"
3. Generate feasibility report  
4. Download analysis PDF
5. Navigate to planning
6. Generate implementation plan
7. Download planning PDF
8. Refresh page and verify persistence

**Expected Results:**
- ✓ All transitions smooth
- ✓ No console errors
- ✓ Both PDFs generate correctly
- ✓ Data persists across pages

---

## Browser Compatibility Testing

Test on:
- ✓ Chrome/Edge (latest)
- ✓ Firefox (latest)
- ✓ Safari (latest)
- ✓ Mobile Chrome (if applicable)

## Performance Testing

### Page Load Times
- Landing page: < 2s
- Analysis page: < 2s
- Planning page: < 3s (initial + data load)

### Report Generation
- Analysis PDF: < 3s
- Planning PDF: < 2s

### Storage
- localStorage payload: < 5MB

## Error Scenarios to Test

### ❌ Test: No Analysis Data

**Steps:**
1. Clear localStorage (DevTools → Application → Clear All)
2. Navigate directly to `/planning`

**Expected Results:**
- ✓ Graceful fallback to mock data
- ✓ Message indicating analysis not found
- ✓ Option to return to analysis

---

### ❌ Test: Backend Down

**Steps:**
1. Stop backend server (Ctrl+C in backend terminal)
2. Try to download report
3. Try to generate plan (if API call)

**Expected Results:**
- ✓ Error message displayed to user
- ✓ Not a crash/blank page
- ✓ User can still navigate

---

### ❌ Test: Invalid Data Input

**Steps:**
1. Try to input invalid values (negative numbers, non-numeric)
2. Try to generate report

**Expected Results:**
- ✓ Input validation prevents submission
- ✓ Error messages guide user
- ✓ No crashes

---

## Network Testing (DevTools → Network Tab)

### Analysis Phase
- `POST /api/report` (optional, only if downloading)
  - Status: 200
  - Size: ~500KB-1MB
  - Time: < 3s

### Planning Phase
- No API calls in current implementation
- All processing client-side

---

## Debugging Tips

### Enable Verbose Logging

Add to `apps/frontend/src/lib/analysisStateManager.ts`:
```typescript
console.log("🔍 DEBUG: State Manager", { current: state });
```

Add to `apps/backend/src/index.ts`:
```typescript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

### Check LocalStorage

```javascript
// In browser console:
console.log(JSON.parse(localStorage.getItem('raincheck_analysis_state')))
```

### Monitor API Calls

```javascript
// Check all API calls in DevTools Network tab
// Filter by XHR/Fetch
// Inspect request/response bodies
```

## Checklist for Release

- [ ] All tests pass
- [ ] No console errors
- [ ] PDF generation works
- [ ] State persistence works
- [ ] Navigation smooth
- [ ] Mobile responsive
- [ ] Environment variables set
- [ ] Backend runs on port 4000
- [ ] Frontend runs on port 3000
- [ ] CORS allows frontend domain

---

## Known Issues & Limitations

1. **No persistent database** - Data lost after 24 hours (localStorage expiry)
2. **No user authentication** - All data visible to anyone with access
3. **Mock API calls** - Planning phase uses mock plan generation
4. **Limited mobile testing** - Optimized for desktop
5. **No offline mode** - Requires backend for PDF generation

---

## Next Steps for Enhancement

- [ ] Add database persistence
- [ ] Implement user authentication
- [ ] Add real plan generation API
- [ ] Improve mobile responsiveness
- [ ] Add email report delivery
- [ ] Implement user profiles/saved projects
- [ ] Add more AI integrations
- [ ] Performance optimizations