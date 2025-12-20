"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const WATER_AMOUNTS = [
  { label: "250ml", value: 0.25 },
  { label: "500ml", value: 0.5 },
  { label: "800ml", value: 0.8 },
  { label: "1L", value: 1.0 },
];

const GOALS = [1, 2, 3, 4, 5];

// Helper function to get local date in YYYY-MM-DD format (not UTC)
// This ensures we always use the user's local timezone
const getLocalDateString = (date: Date = new Date()): string => {
  // Use local time methods to avoid timezone issues
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // getMonth() returns 0-11
  const day = date.getDate();
  
  // Format as YYYY-MM-DD
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  
  return `${year}-${monthStr}-${dayStr}`;
};

export default function Home() {
  const [goal, setGoal] = useState<number>(3);
  const [currentIntake, setCurrentIntake] = useState<number>(0);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [hasShownCelebration, setHasShownCelebration] = useState<boolean>(false);
  const [bubbleData, setBubbleData] = useState<Array<{width: number, height: number, left: number, bottom: number, duration: number}>>([]);
  const [splashData, setSplashData] = useState<Array<{angle: number, distance: number, duration: number}>>([]);
  const [poolBubbleData, setPoolBubbleData] = useState<Array<{width: number, height: number, left: number, bottom: number, duration: number}>>([]);
  const [celebrationParticles, setCelebrationParticles] = useState<Array<{isStar: boolean, size: number, startX: number, startY: number, endX: number, endY: number, color: string, delay: number, duration: number}>>([]);
  const [mounted, setMounted] = useState<boolean>(false);
  const [lastKnownDate, setLastKnownDate] = useState<string>("");

  // Generate all random data on client side to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    // Generate bubble data for jug bubbles
    const generateBubbleData = (count: number) => {
      return Array.from({ length: count }, () => ({
        width: 4 + Math.random() * 6,
        height: 4 + Math.random() * 6,
        left: 10 + Math.random() * 80,
        bottom: 10 + Math.random() * 20,
        duration: 2 + Math.random() * 2,
      }));
    };
    setBubbleData(generateBubbleData(10));
    
    // Generate splash data
    const generateSplashData = (count: number) => {
      return Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * 360 + (Math.random() - 0.5) * 30;
        return {
          angle,
          distance: 40 + Math.random() * 60,
          duration: 0.6 + Math.random() * 0.4,
        };
      });
    };
    setSplashData(generateSplashData(20));
    
    // Generate pool bubble data
    setPoolBubbleData(generateBubbleData(20));
    
    // Generate celebration particles
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#FFA07A', '#98D8C8', '#FF69B4', '#00CED1', '#FF1493'];
    const particles = Array.from({ length: 50 }, (_, i) => {
      const isStar = Math.random() > 0.7;
      const startX = 50 + (Math.random() - 0.5) * 40;
      const startY = 50 + (Math.random() - 0.5) * 40;
      const angle = (Math.PI * 2 * i) / 50;
      const distance = 100 + Math.random() * 100;
      return {
        isStar,
        size: isStar ? 12 : 6,
        startX,
        startY,
        endX: startX + Math.cos(angle) * distance,
        endY: startY + Math.sin(angle) * distance,
        color: colors[i % colors.length],
        delay: i * 0.02,
        duration: 2 + Math.random() * 2, // Pre-generate duration
      };
    });
    setCelebrationParticles(particles);
  }, []);

  // Load from localStorage on mount (only after component is mounted)
  useEffect(() => {
    if (!mounted) return;
    
    // Always get fresh date to ensure we're using today's date
    const now = new Date();
    const today = getLocalDateString(now);
    setLastKnownDate(today);
    
    const savedGoal = localStorage.getItem("water-tracker-goal");
    const savedCelebration = localStorage.getItem("water-tracker-celebration");
    
    // Load today's data if it exists
    const todayData = localStorage.getItem(`water-tracker-${today}`);
    
    if (savedGoal) {
      setGoal(Number(savedGoal));
    }
    
    if (todayData) {
      try {
        const parsed = JSON.parse(todayData);
        // CRITICAL: Only load if it's actually for today - verify the date matches
        if (parsed.date === today) {
          // Load currentIntake if it exists, otherwise use 0 (don't load maxIntake)
          // currentIntake is the actual current value, intake is the max for stats
          setCurrentIntake(parsed.currentIntake !== undefined ? parsed.currentIntake : 0);
          if (parsed.goal) {
            setGoal(parsed.goal);
          }
        } else {
          // If the data is for a different day (e.g., Thursday when it's Friday), start fresh for today
          setCurrentIntake(0);
          // Save today's data as 0 to ensure we're tracking today
          const dailyData = {
            date: today,
            intake: 0,
            currentIntake: 0,
            goal: Number(savedGoal) || 3,
          };
          localStorage.setItem(`water-tracker-${today}`, JSON.stringify(dailyData));
        }
      } catch (e) {
        // If parsing fails, start fresh
        setCurrentIntake(0);
        // Save today's data as 0
        const dailyData = {
          date: today,
          intake: 0,
          currentIntake: 0,
          goal: Number(savedGoal) || 3,
        };
        localStorage.setItem(`water-tracker-${today}`, JSON.stringify(dailyData));
      }
    } else {
      // If no data for today, start fresh (don't load from old format)
      setCurrentIntake(0);
      // Save today's data as 0
      const dailyData = {
        date: today,
        intake: 0, // max intake for stats
        currentIntake: 0, // current intake for UI
        goal: Number(savedGoal) || 3,
      };
      localStorage.setItem(`water-tracker-${today}`, JSON.stringify(dailyData));
    }
    
    if (savedCelebration === "true") {
      setHasShownCelebration(true);
    }
  }, [mounted]);

  // Check for day change and reset at midnight
  useEffect(() => {
    if (!mounted) return;

    const checkDayChange = () => {
      // Always get fresh date
      const now = new Date();
      const today = getLocalDateString(now);
      
      // If the date has changed (new day started)
      if (lastKnownDate && lastKnownDate !== today) {
        // Reset intake for the new day
        setCurrentIntake(0);
        setShowCelebration(false);
        setHasShownCelebration(false);
        localStorage.removeItem("water-tracker-celebration");
        setLastKnownDate(today);
        
        // Save today's data as 0
        const dailyData = {
          date: today,
          intake: 0,
          currentIntake: 0,
          goal: goal,
        };
        localStorage.setItem(`water-tracker-${today}`, JSON.stringify(dailyData));
      } else if (!lastKnownDate) {
        // Initialize lastKnownDate if not set
        setLastKnownDate(today);
      }
    };

    // Check immediately
    checkDayChange();

    // Set up interval to check every minute for day changes
    const interval = setInterval(checkDayChange, 60000); // Check every minute

    // Also check when user interacts (adds water, etc.)
    return () => clearInterval(interval);
  }, [mounted, lastKnownDate, goal]);

  // Save to localStorage whenever state changes (only after component is mounted)
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("water-tracker-goal", goal.toString());
  }, [goal, mounted]);

  useEffect(() => {
    if (!mounted) return;
    
    // CRITICAL: Always calculate today's date fresh right now
    const today = getLocalDateString(new Date());
    
    // Update lastKnownDate
    if (!lastKnownDate || lastKnownDate !== today) {
      setLastKnownDate(today);
    }
    
    localStorage.setItem("water-tracker-intake", currentIntake.toString());
    
    // Also save daily data for stats - preserve maximum intake reached today
    // Use the exact storage key for today
    const storageKey = `water-tracker-${today}`;
    const existingData = localStorage.getItem(storageKey);
    let maxIntake = currentIntake;
    let savedCurrentIntake = currentIntake;
    
    // If data exists for TODAY, keep the maximum intake reached (don't decrease it)
    if (existingData) {
      try {
        const parsed = JSON.parse(existingData);
        // CRITICAL: Only use existing data if it's actually for today
        if (parsed.date === today) {
          maxIntake = Math.max(parsed.intake || 0, currentIntake);
          // Preserve currentIntake if it exists
          if (parsed.currentIntake !== undefined) {
            savedCurrentIntake = Math.max(parsed.currentIntake, currentIntake);
          }
        } else {
          // If stored data is NOT for today, ignore it completely
          maxIntake = currentIntake;
          savedCurrentIntake = currentIntake;
        }
      } catch (e) {
        // If parsing fails, just use current intake
        maxIntake = currentIntake;
        savedCurrentIntake = currentIntake;
      }
    }
    
    // CRITICAL: Re-verify today's date one final time before saving
    const finalTodayCheck = getLocalDateString(new Date());
    if (finalTodayCheck !== today) {
      // Date changed - use the correct date
      const correctToday = finalTodayCheck;
      const correctStorageKey = `water-tracker-${correctToday}`;
      const correctData = {
        date: correctToday,
        intake: currentIntake,
        currentIntake: currentIntake,
        goal: goal,
      };
      localStorage.setItem(correctStorageKey, JSON.stringify(correctData));
      setLastKnownDate(correctToday);
      return;
    }
    
    const dailyData = {
      date: today, // Always use today's date - triple verified
      intake: maxIntake, // Save the maximum intake reached today (for stats)
      currentIntake: savedCurrentIntake, // Save the current intake (for UI)
      goal: goal,
    };
    // Use the exact storage key we calculated
    localStorage.setItem(storageKey, JSON.stringify(dailyData));
  }, [currentIntake, goal, mounted, lastKnownDate]);

  const addWater = (amountInLiters: number) => {
    // CRITICAL: Always calculate today's date fresh right now
    const today = getLocalDateString(new Date());
    
    // Update lastKnownDate to today
    if (!lastKnownDate || lastKnownDate !== today) {
      setLastKnownDate(today);
    }
    
    // If it's a new day, reset first
    if (lastKnownDate && lastKnownDate !== today) {
      setCurrentIntake(0);
      setShowCelebration(false);
      setHasShownCelebration(false);
      localStorage.removeItem("water-tracker-celebration");
    }
    
    const previousIntake = currentIntake;
    const newIntake = previousIntake + amountInLiters;
    setCurrentIntake(newIntake);
    
    // Get today's data ONLY - use the exact date string we just calculated
    const storageKey = `water-tracker-${today}`;
    const existingData = localStorage.getItem(storageKey);
    let maxIntake = newIntake;
    let existingCurrentIntake = newIntake;
    
    if (existingData) {
      try {
        const parsed = JSON.parse(existingData);
        // CRITICAL: Only use data if it's actually for today
        if (parsed.date === today) {
          maxIntake = Math.max(parsed.intake || 0, newIntake);
          if (parsed.currentIntake !== undefined) {
            existingCurrentIntake = Math.max(parsed.currentIntake, newIntake);
          }
        } else {
          // If stored data is NOT for today, ignore it completely
          maxIntake = newIntake;
          existingCurrentIntake = newIntake;
        }
      } catch (e) {
        // If parsing fails, use new intake
        maxIntake = newIntake;
        existingCurrentIntake = newIntake;
      }
    }
    
    // CRITICAL: Re-verify today's date one final time before saving
    const finalTodayCheck = getLocalDateString(new Date());
    if (finalTodayCheck !== today) {
      // Date changed - recalculate and save to correct date
      const correctToday = finalTodayCheck;
      const correctStorageKey = `water-tracker-${correctToday}`;
      const correctData = {
        date: correctToday,
        intake: newIntake,
        currentIntake: newIntake,
        goal: goal,
      };
      localStorage.setItem(correctStorageKey, JSON.stringify(correctData));
      setLastKnownDate(correctToday);
      return;
    }
    
    // Save with both currentIntake and max intake - ONLY for today
    const dailyData = {
      date: today, // Always use today's date - triple verified
      intake: maxIntake, // Maximum intake for stats
      currentIntake: existingCurrentIntake, // Current intake for UI
      goal: goal,
    };
    // Use the exact storage key we calculated
    localStorage.setItem(storageKey, JSON.stringify(dailyData));
    
    // Show celebration when crossing the goal threshold
    if (previousIntake < goal && newIntake >= goal && !hasShownCelebration) {
      setShowCelebration(true);
      setHasShownCelebration(true);
      localStorage.setItem("water-tracker-celebration", "true");
    }
  };

  const handleGoalChange = (newGoal: number) => {
    setGoal(newGoal);
  };

  const clearProgress = () => {
    // Always get fresh date to ensure we're using today's date
    const now = new Date();
    const today = getLocalDateString(now);
    const existingData = localStorage.getItem(`water-tracker-${today}`);
    let maxIntake = 0;
    
    // Preserve the maximum intake reached today (don't overwrite it with 0)
    if (existingData) {
      try {
        const parsed = JSON.parse(existingData);
        maxIntake = parsed.intake || 0;
      } catch (e) {
        maxIntake = 0;
      }
    }
    
    setCurrentIntake(0);
    setShowCelebration(false);
    setHasShownCelebration(false);
    localStorage.removeItem("water-tracker-celebration");
    
    // Save today's data with preserved maximum intake for stats, but currentIntake as 0 for UI
    const dailyData = {
      date: today,
      intake: maxIntake, // Keep the maximum intake reached today (for stats)
      currentIntake: 0, // Reset current intake to 0 (for UI)
      goal: goal,
    };
    localStorage.setItem(`water-tracker-${today}`, JSON.stringify(dailyData));
    // Also clear the old format if it exists
    localStorage.removeItem("water-tracker-intake");
  };

  const progressPercentage = (currentIntake / goal) * 100;

  // Generate evenly distributed positions for water droplets
  const [dropletPositions] = useState(() => {
    const droplets: Array<{top: number, left: number, size: number, delay: number, duration: number}> = [];
    const cols = 6; // 6 columns
    const rows = 5; // 5 rows
    const totalDroplets = cols * rows; // 30 droplets
    
    for (let i = 0; i < totalDroplets; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      
      // Calculate base position in grid - evenly distribute across full width/height
      // Use (col + 0.5) / cols to center in each grid cell
      const baseLeft = ((col + 0.5) / cols) * 100;
      const baseTop = ((row + 0.5) / rows) * 100;
      
      // Add small random offset for natural look (within 12% of grid cell)
      const cellWidth = 100 / cols;
      const cellHeight = 100 / rows;
      const leftOffset = (Math.random() - 0.5) * cellWidth * 0.6;
      const topOffset = (Math.random() - 0.5) * cellHeight * 0.6;
      
      droplets.push({
        top: Math.max(2, Math.min(98, baseTop + topOffset)), // Keep within bounds
        left: Math.max(2, Math.min(98, baseLeft + leftOffset)), // Keep within bounds
        size: 24 + Math.random() * 20,
        delay: Math.random() * 3,
        duration: 3 + Math.random() * 2,
      });
    }
    
    return droplets;
  });

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 relative overflow-hidden">
      {/* Background Water Droplets */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {mounted && dropletPositions.map((droplet, i) => (
          <div
            key={i}
            className="absolute opacity-40 text-blue-400 select-none"
            style={{
              top: `${droplet.top}%`,
              left: `${droplet.left}%`,
              fontSize: `${droplet.size}px`,
              animation: `float ${droplet.duration}s ease-in-out infinite`,
              animationDelay: `${droplet.delay}s`,
            }}
          >
            💧
          </div>
        ))}
      </div>
      {/* Celebration Modal */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fadeIn p-4">
          {/* Fireworks Animation - Colorful particles and stars */}
          {mounted && celebrationParticles.length > 0 && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
              {/* Floating particles */}
              {celebrationParticles.map((particle, i) => (
                <div
                  key={i}
                  className={`absolute ${particle.isStar ? 'star' : 'rounded-full'}`}
                  style={{
                    left: `${particle.startX}%`,
                    top: `${particle.startY}%`,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    backgroundColor: particle.color,
                    boxShadow: `0 0 ${particle.isStar ? '8px' : '4px'} ${particle.color}`,
                    animationName: 'floatParticle',
                    animationDuration: `${particle.duration}s`,
                    animationTimingFunction: 'ease-out',
                    animationIterationCount: 'infinite',
                    animationDelay: `${particle.delay}s`,
                    '--start-x': particle.startX,
                    '--start-y': particle.startY,
                    '--end-x': particle.endX,
                    '--end-y': particle.endY,
                  } as React.CSSProperties}
                />
              ))}
            </div>
          )}
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full mx-4 text-center animate-scaleIn">
            <div className="text-5xl sm:text-6xl mb-4">🎉</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-blue-600 mb-4">Congratulations!</h2>
            <p className="text-base sm:text-lg text-gray-700 mb-6">
              You completed your goal! If you want to drink more water, perhaps start a new goal.
            </p>
            <button
              onClick={() => setShowCelebration(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 w-full sm:w-auto"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* Header with Title and Stats Button */}
      <div className="w-full max-w-4xl mb-6 sm:mb-8 px-4 relative z-10">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-dancing-script text-blue-600 text-center">
          Water Tracker
        </h1>
        <Link
          href="/stats"
          className="absolute top-0 right-0 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 sm:py-2.5 sm:px-5 rounded-lg shadow-md transition-all duration-200 hover:scale-105 active:scale-95 text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="hidden sm:inline">Stats</span>
          <span className="sm:hidden">📊</span>
        </Link>
      </div>

      {/* Goal Selector */}
      <div className="mb-6 sm:mb-8 w-full max-w-md px-4 relative z-10">
        <p className="text-gray-700 text-base sm:text-lg mb-3 sm:mb-4 text-center font-semibold">
          Daily Goal:
        </p>
        <div className="flex gap-2 sm:gap-4 justify-center flex-wrap">
          {GOALS.map((goalValue) => (
            <button
              key={goalValue}
              onClick={() => handleGoalChange(goalValue)}
              className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-all duration-200 text-sm sm:text-base ${
                goal === goalValue
                  ? "bg-blue-600 text-white shadow-lg scale-105"
                  : "bg-white text-blue-600 border-2 border-blue-300 hover:bg-blue-50"
              }`}
            >
              {goalValue}L
            </button>
          ))}
        </div>
      </div>

      {/* Jug Visualization */}
      <div className="mb-8 sm:mb-12 w-full max-w-md px-4 relative z-10">
        <div className={`rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 relative transition-all duration-500 ${
          progressPercentage > 100 ? 'bg-blue-100' : 'bg-white'
        }`}>
          {/* Water Splash Animation - Splashing out from jug and filling the floor */}
          {progressPercentage > 100 && (
            <>
              {/* Splash particles - Water splashing out from top of jug */}
              {mounted && (
                <div className="absolute inset-0 overflow-visible pointer-events-none z-15">
                  {splashData.slice(0, Math.min(Math.floor((progressPercentage - 100) / 2), 20)).map((splash, i) => {
                    const startX = 50;
                    const startY = 30;
                    const endX = startX + Math.cos(splash.angle * Math.PI / 180) * splash.distance;
                    const endY = startY + Math.sin(splash.angle * Math.PI / 180) * splash.distance;
                    
                    return (
                      <div
                        key={i}
                        className="absolute w-3 h-3 bg-blue-400 rounded-full opacity-70"
                        style={{
                          left: `${startX}%`,
                          top: `${startY}%`,
                          animationName: 'splashOut',
                          animationDuration: `${splash.duration}s`,
                          animationTimingFunction: 'ease-out',
                          animationFillMode: 'forwards',
                          animationDelay: `${i * 0.03}s`,
                          '--start-x': startX,
                          '--start-y': startY,
                          '--end-x': endX,
                          '--end-y': endY,
                        } as React.CSSProperties}
                      />
                    );
                  })}
                </div>
              )}
              
              {/* Accumulated Water Background - Gradually fills from bottom */}
              <div 
                className="absolute inset-x-0 rounded-2xl bg-gradient-to-b from-blue-200 to-blue-300 opacity-70 transition-all duration-1000 ease-out"
                style={{
                  height: `${Math.min((progressPercentage - 100) * 1.5, 100)}%`,
                  bottom: 0,
                }}
              >
                {/* Bubbles in the pooled water - more bubbles when really full */}
                {mounted && [...Array(Math.min(Math.floor((progressPercentage - 100) / 3), 20))].map((_, i) => {
                  const bubble = poolBubbleData[i] || poolBubbleData[0] || { width: 5, height: 5, left: 50, bottom: 25, duration: 3 };
                  return (
                    <div
                      key={i}
                      className="absolute rounded-full bg-white opacity-25"
                      style={{
                        width: `${bubble.width}px`,
                        height: `${bubble.height}px`,
                        left: `${bubble.left}%`,
                        bottom: `${bubble.bottom}%`,
                        animationName: 'bubble',
                        animationDuration: `${bubble.duration}s`,
                        animationTimingFunction: 'ease-in-out',
                        animationIterationCount: 'infinite',
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  );
                })}
              </div>
            </>
          )}

          {/* Progress Text - Ensure it's above overflow with proper z-index */}
          <div className="text-center mb-4 sm:mb-6 relative z-30">
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {currentIntake.toFixed(2)} / {goal} L
            </p>
            <p className={`mt-2 font-semibold text-sm sm:text-base ${
              progressPercentage >= 100 ? "text-green-600" : "text-gray-500"
            }`}>
              {progressPercentage.toFixed(1)}% {progressPercentage >= 100 ? "Complete!" : "Complete"}
            </p>
          </div>

          {/* Jug Container - Wrapper to contain overflow */}
          <div className="relative mx-auto z-20" style={{ width: 'clamp(144px, 192px, 100%)', height: 'clamp(192px, 256px, 100%)', maxWidth: '192px', maxHeight: '256px' }}>
            {/* Jug Visual */}
            <div className="relative w-full bg-gray-100 rounded-b-3xl rounded-t-lg border-4 border-blue-300 overflow-visible" style={{ height: '100%', aspectRatio: '3/4' }}>
              {/* Water Fill - Stays blue, fills to top when over goal, can overflow */}
              <div
                className="absolute bottom-0 left-0 right-0 transition-all duration-500 ease-out bg-gradient-to-t from-blue-400 to-blue-300"
                style={{
                  height: `${Math.min(progressPercentage, 100)}%`,
                  borderBottomLeftRadius: '1.5rem',
                  borderBottomRightRadius: '1.5rem',
                }}
              >
                {/* Water Ripple Effect */}
                <div className="absolute top-0 left-0 right-0 h-2 bg-blue-200 opacity-50"></div>
                
                {/* Air Bubbles - Floating up in the water, more bubbles when full */}
                {mounted && [...Array(progressPercentage > 80 ? 10 : 5)].map((_, i) => {
                  const bubble = bubbleData[i] || bubbleData[0] || { width: 7, height: 7, left: 50, bottom: 15, duration: 3 };
                  return (
                    <div
                      key={i}
                      className="absolute rounded-full bg-white opacity-30"
                      style={{
                        width: `${bubble.width}px`,
                        height: `${bubble.height}px`,
                        left: `${bubble.left}%`,
                        bottom: `${bubble.bottom}%`,
                        animationName: 'bubble',
                        animationDuration: `${bubble.duration}s`,
                        animationTimingFunction: 'ease-in-out',
                        animationIterationCount: 'infinite',
                        animationDelay: `${i * 0.4}s`,
                      }}
                    />
                  );
                })}
              </div>
              
              {/* Jug Handle */}
              <div className="absolute top-8 -right-6 w-12 h-20 border-4 border-blue-300 rounded-r-full bg-transparent z-10"></div>
              
              {/* Goal Line - Highlighted, only show if goal doesn't actually match a liter marker */}
              {!Array.from({ length: Math.ceil(goal) }, (_, i) => i + 1).includes(goal) && (
                <div
                  className="absolute left-0 right-0 border-t-2 border-blue-600 z-10"
                  style={{
                    bottom: "100%",
                  }}
                >
                  <span className="absolute -left-10 sm:-left-12 text-xs text-blue-600 font-bold">
                    Goal
                  </span>
                </div>
              )}
              
              {/* Measurement Markers - Show markers up to the goal */}
              {Array.from({ length: Math.ceil(goal) }, (_, i) => i + 1).map((marker) => {
                const markerPercentage = (marker / goal) * 100;
                if (markerPercentage <= 100) {
                  const isGoalMarker = marker === goal;
                  return (
                    <div
                      key={marker}
                      className={`absolute left-0 right-0 z-10 ${
                        isGoalMarker ? 'border-t-2 border-blue-600' : 'border-t border-blue-200'
                      }`}
                      style={{
                        bottom: `${markerPercentage}%`,
                      }}
                    >
                      <span className={`absolute -left-10 sm:-left-12 text-xs font-semibold ${
                        isGoalMarker ? 'text-blue-600 font-bold' : 'text-gray-500'
                      }`}>
                        {isGoalMarker ? 'Goal' : `${marker}L`}
                      </span>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>

          {/* Clear Button - Bottom Right */}
          <button
            onClick={clearProgress}
            className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 bg-red-500 hover:bg-red-600 text-white font-semibold px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg shadow-md transition-all duration-200 hover:scale-105 active:scale-95 text-xs sm:text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Water Amount Buttons */}
      <div className="w-full max-w-md mb-6 sm:mb-8 px-4 relative z-10">
        <p className="text-gray-700 text-base sm:text-lg mb-3 sm:mb-4 text-center font-semibold">
          Add Water:
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {WATER_AMOUNTS.map((amount) => (
            <button
              key={amount.label}
              onClick={() => addWater(amount.value)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 sm:py-4 px-4 sm:px-6 rounded-xl shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              {amount.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}


