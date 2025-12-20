# 💧 Water Tracker

A beautiful and intuitive web application to help you track your daily water intake. Built with Next.js 16, React, TypeScript, and Tailwind CSS.

## ✨ Features

- **Visual Water Jug**: See your progress with an animated water jug that fills up as you drink
- **Customizable Goals**: Set your daily water intake goal (1L, 2L, or 3L)
- **Quick Add Buttons**: Easily log water intake with preset amounts (250ml, 500ml, 800ml, 1L)
- **Progress Tracking**: Real-time display of your current intake vs. daily goal
- **Persistent Storage**: Your progress is automatically saved to localStorage and persists across page refreshes
- **Beautiful UI**: Modern, responsive design with smooth animations and a gradient background
- **Weekly Stats Page**: All your water drinking habits in this week are tracked and stored here for you to see

## 🛠️ Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Google Fonts** - Dancing Script for the elegant cursive title

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed on your system
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/ronitchopra7/drink-water.git
cd drink-water
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

## 📖 Usage

1. **Set Your Goal**: Click on one of the goal buttons (1L, 2L, or 3L) to set your daily water intake target
2. **Track Your Intake**: Click the water amount buttons (250ml, 500ml, 800ml, or 1L) whenever you drink water
3. **Monitor Progress**: Watch the jug fill up and see your progress percentage as you reach your daily goal
4. **Your Data Persists**: Your goal and current intake are automatically saved, so you can close the browser and come back later

## 📁 Project Structure

```
drink-water/
├── app/
│   ├── layout.tsx      # Root layout with font configuration
│   ├── page.tsx        # Main water tracker component
│   └── globals.css     # Global styles and Tailwind directives
├── package.json        # Project dependencies and scripts
├── tsconfig.json       # TypeScript configuration
├── tailwind.config.ts  # Tailwind CSS configuration
├── next.config.js      # Next.js configuration
└── README.md           # This file
```

## 🎯 Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the production application
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint to check for code issues

## 🎨 Features in Detail

### Water Jug Visualization
The jug displays:
- Current water level with smooth fill animation
- Measurement markers based on your selected goal
- Percentage completion
- A handle for a realistic jug appearance

### Goal Selection
Choose from three preset daily goals:
- **1 Liter** - For light activity days
- **2 Liters** - Standard daily recommendation
- **3 Liters** - For active lifestyles or hot climates

### Quick Add Options
Four convenient preset amounts:
- **250ml** - Small glass
- **500ml** - Medium bottle
- **800ml** - Large bottle
- **1L** - Full liter

## 💾 Data Storage

All data is stored locally in your browser's localStorage:
- `water-tracker-goal` - Your selected daily goal
- `water-tracker-intake` - Your current water intake

Your data never leaves your device, ensuring complete privacy.

## 🎯 Future Enhancements

Potential features for future versions:
- Daily reset functionality
- Weekly/monthly statistics
- Custom water amount input
- Multiple goal types (daily, weekly)
- Dark mode support
- Mobile app version

---

**Stay hydrated! 💧**

