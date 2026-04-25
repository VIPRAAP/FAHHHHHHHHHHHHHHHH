# Project Horizon 🌟

**An Interactive Life Milestone Timeline with Compound Interest Projection**

A professional, cyberpunk-themed financial planning application that helps you visualize and achieve your life goals through intelligent timeline management and real-time what-if scenario analysis.

---

## 🎯 Problem Statement (PS-09)

Build an interactive life milestone timeline with:
- **Drag-to-place temporal positioning** across an age-indexed axis
- **Compound-interest savings projection** accounting for sequential milestone capital drawdowns
- **Real-time what-if scenario recalculation** on savings rate parameter mutation
- **Multi-scale axis zoom** with animated marker reflow

---

## 💡 Real-Life Scenario

**Aditya, 28**, opens Project Horizon and creates his timeline:

1. He drags a milestone node to **age 32** → "Buy an apartment in Pune" at **₹80 lakhs**
2. Adds another at **age 35** → "Start my studio" at **₹15 lakhs**
3. Enters **₹25,000 monthly savings** → compound projection arc renders across timeline
4. His apartment milestone shows **amber shortfall indicator** ⚠️
5. Adjusts savings to **₹32,000/month** → projection arc shifts upward
6. Shortfall indicator resolves to **green** ✓
7. System shows exact parameter delta needed to achieve his plan

---

## ✨ Key Features Implemented

### 1. **Age-Indexed Timeline** (20-80 years)
- Horizontally scrollable canvas with smooth scrolling
- Drag-to-place milestone markers with snap-to-age precision
- Three zoom levels: **Full Life** | **10-Year** | **5-Year**
- Animated axis rescaling without DOM reflow jank
- Neon-themed age markers with current age highlighting

### 2. **Milestone Management System**
- **8 Categories** with distinct neon colors and emojis:
  - 🏠 Housing (Cyan)
  - 💼 Business (Purple)
  - ✈️ Travel (Green)
  - 🎓 Education (Orange)
  - 💑 Marriage (Pink)
  - 🚗 Vehicle (Blue)
  - 📈 Investment (Yellow)
  - ⭐ Other (Gray)
- Comprehensive milestone editor modal
- Real-time required savings calculator
- Template library with 8 pre-configured life goals

### 3. **Compound Savings Projection**
- **Forward simulation algorithm** accounting for:
  - Initial capital
  - Monthly savings compounded annually
  - Interest accumulation
  - Sequential capital drawdowns at milestone ages
- Visual projection chart with neon gradient
- Milestone markers on projection arc
- Interactive tooltips showing year-by-year breakdown

### 4. **Shortfall Indicator System**
- **Contextual status flags**:
  - ✓ **Green (On Track)**: Balance ≥ Milestone Cost
  - ⚠️ **Amber (At Risk)**: Balance < Milestone Cost
- Tooltips display exact shortfall amount
- Real-time recalculation on any parameter change

### 5. **What-If Scenario Engine**
- **Live parameter controls**:
  - Current Savings (Net Worth Baseline)
  - Monthly Savings Rate
  - Interest Rate (%)
  - Inflation Rate (%) with toggle
- Instant projection recalculation (debounced for performance)
- Visual feedback across timeline and chart

### 6. **Multi-Scale Zoom System**
- **Three zoom modes**:
  - 🔍 **Full Life**: 25px per year (overview)
  - 🔎 **10-Year**: 50px per year (balanced)
  - 🔬 **5-Year**: 100px per year (detailed)
- Coordinate transform architecture (CSS scale)
- Animated marker repositioning
- No layout reflow jank

---

## 🎨 Design Philosophy

### **Cyberpunk Neon Aesthetic**
- **Black background** with animated grid overlay
- **Neon colors**: Cyan (#06b6d4), Yellow (#facc15), Purple (#a855f7)
- **Glowing effects** on all interactive elements
- **Backdrop blur** for depth and professionalism
- **Smooth animations** using Framer Motion

### **Professional UI/UX**
- Clean, modern interface
- Intuitive drag-and-drop interactions
- Hover effects revealing contextual information
- Responsive design (mobile-friendly)
- Monospace fonts for numerical data

---

## 🏗️ Technical Architecture

### **Tech Stack**
- **React 19** with TypeScript
- **Framer Motion** for animations
- **Recharts** for data visualization
- **Tailwind CSS** for styling
- **Vite** for build tooling

### **Core Algorithms**

#### **Forward Simulation (Projection Calculation)**
```typescript
let balance = initialAmount;
for (age = startAge to endAge) {
  balance += monthlySavings * 12;
  balance += balance * (interestRate / 100);
  
  // Deduct milestone costs at this age
  balance -= milestoneCosts[age];
  
  store(balance, age);
}
```

#### **Shortfall Detection**
```typescript
for each milestone at age X {
  if (projectedBalance[X] >= milestone.cost) {
    status = 'on-track' ✓
  } else {
    status = 'at-risk' ⚠️
    shortfall = milestone.cost - projectedBalance[X]
  }
}
```

#### **Required Savings Calculator**
Uses Future Value of Annuity formula:
```typescript
FV = P × [((1 + r)^n - 1) / r]
P = FV × r / ((1 + r)^n - 1)
requiredMonthly = P / 12
```

### **Performance Optimizations**
- **useMemo** for expensive calculations
- **useCallback** for event handlers
- **CSS transforms** instead of DOM mutations
- **Debounced inputs** for real-time updates
- **Lazy rendering** for large timelines

---

## 🚀 Getting Started

### **Prerequisites**
- Node.js 18+
- npm or yarn

### **Installation**
```bash
npm install
```

### **Development**
```bash
npm run dev
```

### **Production Build**
```bash
npm run build
```

---

## 📖 User Guide

### **1. Login**
- Enter your name, email, and current age
- No backend required - all data stored locally
- Click "Launch Timeline" to begin

### **2. Configure Financial Parameters**
- **Current Savings**: Your starting capital
- **Monthly Savings**: Amount you can save each month
- **Interest Rate**: Expected annual returns (e.g., 12% for equity)
- **Inflation Rate**: Annual cost increase (toggle ON/OFF)

### **3. Add Milestones**
- **Quick Add**: Click "Templates" → Select pre-configured goal
- **Custom Add**: Click "+ Add Milestone" → Fill details
- **Categories**: Choose from 8 life goal categories
- **Required Savings**: System calculates exact monthly amount needed

### **4. Timeline Interaction**
- **Drag Markers**: Click and drag milestones to change target age
- **Zoom Controls**: Switch between Full/10Y/5Y views
- **Hover Tooltips**: See detailed balance/shortfall information
- **Click to Edit**: Click any milestone to modify details

### **5. Analyze Projections**
- **Chart View**: Visualize balance growth over your lifetime
- **Status Indicators**: Green (on-track) | Amber (at-risk)
- **Stats Dashboard**: Track total goals, achievable count, final balance
- **What-If Scenarios**: Adjust inputs to optimize your plan

---

## 🎯 Constraint Solutions

### **Complex Projection with Capital Drawdowns**
**Challenge**: Standard compound interest formulas don't account for non-uniform withdrawals at future ages.

**Solution**: Forward simulation pass that:
- Iterates year-by-year from start to end age
- Compounds interest on current balance
- Deducts milestone costs when reached
- Reduces compounding base for subsequent years

### **Timeline Zoom Without Jank**
**Challenge**: Rescaling timeline and repositioning markers causes layout reflow.

**Solution**: Coordinate transform architecture:
- Map age to pixel position: `x = (age - startAge) × pixelsPerYear[zoomLevel]`
- Use CSS `transform: scaleX()` for smooth zooming
- Recalculate marker positions on zoom change
- Framer Motion handles animation interpolation

---

## 🌟 Bonus Features

### **✓ Inflation Adjustment Toggle**
- Configurable annual inflation rate
- Adjusts future costs: `adjustedCost = cost × (1 + inflationRate)^years`
- Can be enabled/disabled dynamically

### **✓ Milestone Template Library**
- 8 pre-seeded life stage configurations:
  - Buy Apartment (₹80L @ 32)
  - Start Business (₹15L @ 35)
  - World Tour (₹5L @ 40)
  - Masters Degree (₹20L @ 26)
  - Wedding (₹12L @ 30)
  - Dream Car (₹15L @ 29)
  - Stock Portfolio (₹10L @ 27)
  - Retirement Fund (₹5Cr @ 60)
- One-click import to timeline
- Fully customizable after addition

### **✓ Per-Milestone Status with Narrative Tooltips**
- **On-Track** ✓: "You're on track! Balance: ₹XX.XL"
- **At-Risk** ⚠️: "Short by ₹X.XL • Need ₹XX,XXX/month"
- Shows specific numeric gap
- Hover reveals full breakdown

---

## 📊 Data Flow

```
User Input → Financial State → Forward Simulation
                                      ↓
                            Yearly Projections Array
                                      ↓
                     ┌─────────────────┴─────────────────┐
                     ↓                                   ↓
              Timeline Rendering                Chart Visualization
                     ↓                                   ↓
          Milestone Status Calculation         Interactive Tooltips
                     ↓
          Shortfall Indicators (✓/⚠️)
```

---

## 🎭 Project Highlights

### **Why This Stands Out**
1. **Professional Neon Aesthetic**: Unique cyberpunk theme with consistent design language
2. **Complex Financial Math**: Accurate compound interest with sequential drawdowns
3. **Smooth Animations**: Framer Motion + CSS transforms for 60fps interactions
4. **Real-World Utility**: Solves actual financial planning problem
5. **Zero Backend**: Fully client-side with localStorage persistence
6. **TypeScript**: Type-safe codebase for maintainability

### **Technical Achievements**
- ✅ Forward simulation accounting for capital drawdowns
- ✅ Coordinate transform zoom without DOM reflow
- ✅ Real-time recalculation with debouncing
- ✅ Drag-and-drop with snap-to-age precision
- ✅ Multi-category milestone system
- ✅ Required savings calculator
- ✅ Inflation adjustment engine
- ✅ Template library system

---

## 📱 Screenshots & Demo

### **Login Page**
- Cyberpunk welcome screen
- Animated background orbs
- Clean input forms with neon borders

### **Dashboard**
- User profile header
- Financial parameter controls
- Zoom level selector
- Action buttons (Add/Templates/Inflation)

### **Timeline Canvas**
- Age markers (20-80)
- Draggable milestone nodes
- Category-colored badges
- Status indicators (✓/⚠️)
- Hover tooltips

### **Projection Chart**
- Neon gradient area chart
- Milestone reference lines
- Current age indicator
- Interactive tooltips

### **Milestone Editor**
- Category selection grid
- Age and cost inputs
- Required savings insight
- Delete option for existing

### **Template Library**
- 8 pre-configured goals
- Category badges
- Cost and age preview
- One-click import

---

## 🔮 Future Enhancements

- **Scenario Comparison**: Side-by-side what-if analysis
- **Export/Import**: Save/load planning configurations
- **Multi-Currency**: Support for USD, EUR, etc.
- **Tax Calculations**: Account for tax on returns
- **Mobile App**: React Native version
- **Collaborative Planning**: Share timelines with partner
- **AI Suggestions**: ML-powered goal recommendations

---

## 👨‍💻 Developer Notes

### **Project Structure**
```
src/
├── components/
│   ├── LoginPage.tsx           # Authentication screen
│   ├── Dashboard.tsx           # Main application container
│   ├── ControlPanel.tsx        # Financial inputs & controls
│   ├── Timeline.tsx            # Age-indexed timeline canvas
│   ├── ProjectionChart.tsx     # Recharts visualization
│   ├── MilestoneEditor.tsx     # Create/edit milestone modal
│   └── TemplateLibrary.tsx     # Pre-configured goals
├── data/
│   └── milestoneTemplates.ts   # Template definitions & categories
├── types/
│   └── index.ts                # TypeScript interfaces
├── utils/
│   ├── financialCalculations.ts # Core math engine
│   └── timeline.ts             # Age-to-pixel mapping
├── App.tsx                     # Root component with state
├── index.css                   # Global neon theme styles
└── main.tsx                    # React entry point
```

### **Key Algorithms**
- `calculateProjections()`: Forward simulation with drawdowns
- `calculateMilestoneStatuses()`: Shortfall detection
- `calculateRequiredMonthlySavings()`: Future value of annuity
- `ageToX()` / `xToAge()`: Coordinate mapping
- `formatCurrency()`: Indian number system (L/Cr)

---

## 📜 License

This project is built for educational purposes as part of the **Project Horizon** initiative.

---

## 🙏 Acknowledgments

- **Problem Statement**: PS-09 Project Horizon
- **Design Inspiration**: Cyberpunk aesthetic, financial planning apps
- **Libraries**: React, Framer Motion, Recharts, Tailwind CSS

---

**Built with 💙 for ambitious planners who think in decades**

*Project Horizon - Where Financial Dreams Meet Timeline Reality*
