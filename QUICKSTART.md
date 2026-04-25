# 🚀 Quick Start Guide - Project Horizon

## What You'll Experience

**Project Horizon** is a professional financial timeline planner with a stunning cyberpunk neon aesthetic. Plan your life milestones with precision using compound interest projections and real-time what-if scenarios.

---

## ⚡ 5-Minute Walkthrough

### **Step 1: Launch the App**
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### **Step 2: Login Screen**
- **Enter your details**:
  - Name: `Aditya Kumar`
  - Email: `aditya@example.com`
  - Age: `28`
- **Click**: "Launch Timeline"

You'll see a stunning black background with neon cyan glowing elements!

---

### **Step 3: Set Your Financial Baseline**

The **Control Panel** at the top has neon-themed inputs:

1. **💰 Current Savings**: `500000` (₹5L)
2. **📊 Monthly Savings**: `25000` (₹25K/month)
3. **📈 Interest Rate**: `12` (12% annual)
4. **🔥 Inflation Rate**: `6` (6% annual)

**Try this**: Change Monthly Savings to `32000` and watch the projection update instantly!

---

### **Step 4: Add Your First Milestone**

#### **Option A: Use Templates** (Recommended for first time)
1. Click **"Templates"** button (purple)
2. Choose **"Buy Apartment in Pune"** (🏠 Cyan card)
3. It automatically adds to your timeline at age 32!

#### **Option B: Create Custom**
1. Click **"+ Add Milestone"** button (cyan gradient)
2. Fill in:
   - **Name**: "Start My Studio"
   - **Category**: Click 💼 Business (purple)
   - **Age**: `35`
   - **Cost**: `1500000` (₹15L)
3. See **Required Savings** calculation appear!
4. Click **"Add Milestone"**

---

### **Step 5: Interact with Timeline**

The middle section is your **interactive timeline** (20-80 years):

**Drag a Milestone**:
- Click and hold any milestone marker
- Drag left/right to change age
- Watch the projection recalculate in real-time!

**Hover Effects**:
- Hover over any milestone
- See neon tooltip with:
  - Balance at that age
  - Cost requirement
  - Shortfall (if any)

**Status Indicators**:
- ✓ **Green badge** = On Track (you can afford it!)
- ⚠️ **Amber badge** = At Risk (shortfall detected)

---

### **Step 6: Zoom the Timeline**

Top-right has **3 zoom buttons**:

1. **📐 Full Life**: See ages 20-80 (overview)
2. **🔍 10-Year**: Medium detail (default)
3. **🔬 5-Year**: Maximum detail (super zoomed)

**Try it**: Click each and watch smooth animated transitions!

---

### **Step 7: Analyze Your Projection**

Scroll down to see the **neon chart**:

- **Cyan glowing line** = Your projected balance
- **Yellow dashed lines** = Milestones
- **Blue dashed line** = Current age ("NOW")

**Hover over chart** to see year-by-year breakdown:
- Balance
- Savings added
- Interest earned
- Expenses (milestone costs)

---

### **Step 8: Try What-If Scenarios**

**Experiment 1**: Increase Monthly Savings
- Change `25,000` → `40,000`
- Watch amber ⚠️ indicators turn green ✓

**Experiment 2**: Enable Inflation
- Click **"Inflation OFF"** button → turns yellow "Inflation ON"
- Future costs adjust automatically

**Experiment 3**: Change Interest Rate
- Try `8%` (conservative) vs `15%` (aggressive)
- See dramatic difference in final balance

---

## 🎯 Key Features to Try

### **1. Milestone Editor**
- Click any milestone on timeline
- Edit label, cost, age, category
- See **Required Monthly Savings** update
- Delete if needed

### **2. Template Library**
Pre-configured goals to explore:
- 🏠 Buy Apartment (₹80L @ 32)
- 💼 Start Studio (₹15L @ 35)
- ✈️ World Tour (₹5L @ 40)
- 🎓 Masters Degree (₹20L @ 26)
- 💑 Wedding (₹12L @ 30)
- 🚗 Dream Car (₹15L @ 29)
- 📈 Stock Portfolio (₹10L @ 27)
- ⭐ Retirement Fund (₹5Cr @ 60)

### **3. Shortfall Detection**
1. Add "Buy Apartment" at age 32
2. Set Monthly Savings to `15,000` (low)
3. See amber ⚠️ indicator
4. Hover to see exact shortfall
5. Increase savings until it turns green ✓

### **4. Drag Precision**
- Drag milestone while watching age indicator
- Release to snap to nearest year
- Projection recalculates instantly

---

## 💡 Pro Tips

### **Realistic Scenario: Aditya's Plan**
```
Age: 28
Current Savings: ₹5,00,000
Monthly Savings: ₹25,000
Interest Rate: 12%

Goals:
1. Wedding @ 30 → ₹12L
2. Buy Apartment @ 32 → ₹80L
3. Start Studio @ 35 → ₹15L
4. World Tour @ 40 → ₹5L
```

**Question**: Can Aditya achieve all goals?

**Answer**: 
- At ₹25K/month → Apartment shows ⚠️ shortfall
- Increase to ₹32K/month → All goals turn ✓
- Required savings shown in milestone editor!

---

## 🎨 UI/UX Highlights

### **Neon Cyberpunk Theme**
- **Black background** with grid overlay
- **Cyan (#06b6d4)** for primary elements
- **Yellow (#facc15)** for warnings/milestones
- **Purple (#a855f7)** for templates/special
- **Glowing shadows** on hover
- **Smooth animations** everywhere

### **Professional Polish**
- Backdrop blur for depth
- Framer Motion animations
- Responsive design
- Monospace fonts for numbers
- Custom scrollbars
- Gradient buttons

---

## 🔧 Advanced Usage

### **Keyboard Shortcuts** (Future)
- `Ctrl + M` → Add Milestone
- `Ctrl + T` → Open Templates
- `Ctrl + Z` → Undo (coming soon)

### **Export Data** (Future)
```javascript
// Save your timeline
localStorage.setItem('horizonData', JSON.stringify(state))

// Load saved timeline
const saved = JSON.parse(localStorage.getItem('horizonData'))
```

---

## 🐛 Troubleshooting

### **Chart Not Showing**
- Ensure you have at least 1 milestone added
- Check browser console for errors
- Try refreshing the page

### **Drag Not Working**
- Make sure you're clicking the milestone icon (not label)
- Try clicking and holding for 200ms
- Disable browser extensions if issues persist

### **Performance Issues**
- Reduce number of milestones (< 20 recommended)
- Use lower zoom level (Full Life)
- Close other browser tabs

---

## 📊 Understanding the Math

### **Compound Interest Formula**
```
FV = PV × (1 + r)^n + PMT × [((1 + r)^n - 1) / r]

Where:
FV = Future Value (your balance)
PV = Present Value (current savings)
r = Interest rate (annual)
n = Number of years
PMT = Payment (yearly savings)
```

### **Why Forward Simulation?**
Standard formulas don't account for:
- Multiple withdrawals at different ages
- Reduced compounding base after withdrawals
- Non-uniform capital drawdowns

Our simulation:
1. Starts with your current savings
2. Adds monthly savings (× 12) each year
3. Compounds interest on total
4. Deducts milestone costs when reached
5. Continues with reduced balance

**This gives accurate real-world projections!**

---

## 🎓 Learning Outcomes

After 10 minutes with Project Horizon, you'll understand:

1. **Power of Compound Interest**
   - How small monthly savings grow exponentially
   - Impact of interest rate on final balance

2. **Goal-Based Planning**
   - Setting specific financial targets
   - Timeline-based milestone thinking

3. **Trade-Off Analysis**
   - Balancing multiple competing goals
   - Adjusting savings vs delaying goals

4. **Financial Feasibility**
   - Realistic vs aspirational planning
   - Required actions to achieve dreams

---

## 🌟 Next Steps

### **Beginner**
1. Add 3 milestones from templates
2. Adjust monthly savings to make all green
3. Experiment with different interest rates

### **Intermediate**
1. Create custom milestones for unique goals
2. Enable inflation and see cost adjustments
3. Try different zoom levels while dragging

### **Advanced**
1. Plan retirement corpus calculation
2. Optimize savings allocation across goals
3. Model aggressive vs conservative returns

---

## 🎉 Have Fun Planning!

Remember: This is YOUR financial future. Play around, experiment, and discover what's possible!

**Questions?** Check the main README.md for detailed documentation.

**Feedback?** We'd love to hear how Project Horizon helps your planning!

---

**Happy Planning! 🚀💰✨**

*Project Horizon - Where Dreams Meet Timeline Reality*
