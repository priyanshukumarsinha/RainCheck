# 🚀 RainCheck - Quick Start Guide

**Status: ✅ FULLY OPERATIONAL**

Both backend and frontend are running successfully!

---

## 📍 Access Points

| Service | URL | Status |
|---------|-----|--------|
| **Frontend App** | http://localhost:3000 | ✅ Ready |
| **Backend API** | http://localhost:4000 | ✅ Ready |
| **API Health** | http://localhost:4000/api/report/test | ✅ Working |

---

## 🎯 User Journey

### Step 1: Landing Page
```
Open → http://localhost:3000
```
- See the hero section with project overview
- Click blue **"Start Analysis"** button

### Step 2: Analysis Phase
```
Navigates to → http://localhost:3000/analysis
```

**What Happens:**
1. Enter project parameters (roof area, rainfall, tank size, etc.)
2. System generates feasibility report with:
   - Summary metrics
   - Financial analysis
   - Environmental impact
   - AI-powered insights
3. **Download Analysis PDF** - Click "Download Report" button
4. **Proceed to Planning** - Click blue "Proceed to Planning →" button

### Step 3: Planning Phase
```
Navigates to → http://localhost:3000/planning
```

**What Happens:**
1. System automatically loads your analysis data
2. Shows:
   - Quick facts (roof area, harvest, tank size, cost)
   - Investment & returns
   - Implementation timeline
   - Tank specifications
   - Cost breakdown
   - Vendor recommendations
   - Subsidy information
3. **Download Plan PDF** - Click "Download Plan" button
4. View comprehensive implementation roadmap

---

## 🔄 If You Stop the Servers

To restart:

**Terminal 1 - Backend:**
```bash
cd /workspaces/RainCheck/apps/backend
pnpm run dev
# Output: ✅ Server running at http://localhost:4000
```

**Terminal 2 - Frontend:**
```bash
cd /workspaces/RainCheck/apps/frontend
pnpm run dev
# Output: ✓ Ready in X.Xs
```

---

## 🧪 Test the API Directly

### Test Backend Health
```bash
curl http://localhost:4000/
```

### Test Report API
```bash
curl http://localhost:4000/api/report/test
```

### Expected Response
```json
{
  "status": "✅ Report API is working"
}
```

---

## 📊 What's Working

### Phase Transitions
- ✅ Landing Page → Analysis (via button)
- ✅ Analysis → Planning (via button)
- ✅ Data persists when navigating between phases

### Reports
- ✅ Analysis PDF downloads (server-generated)
- ✅ Planning PDF downloads (client-generated)
- ✅ Both printable and saveable

### State Management
- ✅ Analysis data saved locally for 24 hours
- ✅ Planning phase loads previous analysis
- ✅ Refresh page → data still available

### API
- ✅ Backend accepts report data
- ✅ Generates HTML dynamically
- ✅ Frontend can print/save as PDF

---

## 💡 Tips

1. **PDF Download Issues?**
   - Most browsers auto-open a print dialog
   - You can also save the PDF directly from print dialog
   - Use Ctrl+P or Cmd+P to manually print

2. **Modify Input Values?**
   - Analysis page shows default values
   - All fields are editable (try changing them)
   - Generate report to see updated calculations

3. **Check Saved Data?**
   - Open DevTools (F12)
   - Go to Application → LocalStorage
   - Find key: `raincheck_analysis_state`
   - Contains all your analysis data

4. **Backend Not Starting?**
   - Ensure port 4000 is not in use: `lsof -i :4000`
   - Check Node.js version: `node --version` (need 18+)
   - Try: `cd apps/backend && pnpm install && pnpm run build`

5. **Frontend Not Loading?**
   - Ensure port 3000 is not in use: `lsof -i :3000`
   - Try: `cd apps/frontend && pnpm install`
   - Check for console errors (F12)

---

## 📚 Documentation

- **Full Details**: See `Readme.md`
- **Testing Guide**: See `TESTING.md`
- **Completion Summary**: See `COMPLETION_SUMMARY.md`
- **Environment Config**: See `.env.local.example`

---

## 🎉 You're All Set!

**The RainCheck application is fully integrated and ready to use!**

### Next Steps:
1. Open http://localhost:3000 in your browser
2. Click "Start Analysis"
3. Follow the workflow through analysis and planning
4. Download your personalized reports
5. Explore all features and test the integration

**Happy harvesting! 🌧️**
