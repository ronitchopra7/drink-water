"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface DailyData {
  date: string;
  intake: number;
  goal: number;
}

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

export default function StatsPage() {
  const [weeklyData, setWeeklyData] = useState<DailyData[]>([]);
  const [mounted, setMounted] = useState<boolean>(false);

  // Generate evenly distributed positions for water droplets - MUST be before any conditional returns
  const [dropletPositions] = useState(() => {
    const droplets: Array<{top: number, left: number, size: number, delay: number, duration: number}> = [];
    const cols = 5; // 5 columns
    const rows = 5; // 5 rows
    const totalDroplets = cols * rows; // 25 droplets
    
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
        size: 22 + Math.random() * 18,
        delay: Math.random() * 3,
        duration: 3 + Math.random() * 2,
      });
    }
    
    return droplets;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Function to load weekly data - only shows current week (Sunday to Saturday)
  const loadWeeklyData = useCallback(() => {
    // CRITICAL: Always get fresh date to ensure we're using today's date (local time)
    const now = new Date();
    const weekData: DailyData[] = [];
    const goal = Number(localStorage.getItem("water-tracker-goal")) || 3;

    // Calculate the start of the current week (Sunday)
    // getDay() returns 0 for Sunday, 1 for Monday, etc.
    const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - currentDay); // Go back to Sunday
    startOfWeek.setHours(0, 0, 0, 0); // Set to start of day

    // Get data for the current week (Sunday through Saturday)
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i); // Add days from Sunday
      const dateKey = getLocalDateString(date); // YYYY-MM-DD format (local time)
      
      // Get stored data for this date - the storage key is the source of truth
      const storageKey = `water-tracker-${dateKey}`;
      const storedData = localStorage.getItem(storageKey);
      
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          // Use the data if it exists - the storage key already verifies the date
          // If parsed.date doesn't match, still use the data since the key is correct
          weekData.push({
            date: dateKey,
            intake: parsed.intake || 0, // Use max intake for stats (preserved from that day)
            goal: parsed.goal || goal,
          });
        } catch (e) {
          // If parsing fails, treat as no data
          weekData.push({
            date: dateKey,
            intake: 0,
            goal: goal,
          });
        }
      } else {
        // No data for this date - check if there's data with a slightly different format
        // This handles edge cases where data might have been saved differently
        let foundData = false;
        
        // Try to find data by checking all localStorage keys
        for (let j = 0; j < localStorage.length; j++) {
          const key = localStorage.key(j);
          if (key && key.startsWith('water-tracker-')) {
            const keyDate = key.replace('water-tracker-', '');
            // If the date matches (even if format was slightly different), use it
            if (keyDate === dateKey) {
              try {
                const parsed = JSON.parse(localStorage.getItem(key) || '{}');
                weekData.push({
                  date: dateKey,
                  intake: parsed.intake || 0,
                  goal: parsed.goal || goal,
                });
                foundData = true;
                break;
              } catch (e) {
                // Continue searching
              }
            }
          }
        }
        
        if (!foundData) {
          // No data found for this date
          weekData.push({
            date: dateKey,
            intake: 0,
            goal: goal,
          });
        }
      }
    }

    setWeeklyData(weekData);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    // Load data immediately
    loadWeeklyData();
    
    // Also listen for storage events to update when data changes in other tabs
    const handleStorageChange = () => {
      loadWeeklyData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Refresh data every 5 seconds to catch any updates
    const interval = setInterval(loadWeeklyData, 5000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [mounted, loadWeeklyData]);

  // Helper to parse YYYY-MM-DD date string in local time (not UTC)
  const parseLocalDate = (dateString: string): Date => {
    const [year, month, day] = dateString.split('-').map(Number);
    // Create date in local timezone (month is 0-indexed in Date constructor)
    return new Date(year, month - 1, day);
  };

  const getDayName = (dateString: string) => {
    const date = parseLocalDate(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  const getDayAbbreviation = (dateString: string) => {
    const date = parseLocalDate(dateString);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  };

  // Use a fixed maximum scale (5L) for better visual scaling, or use the actual max if higher
  const maxIntake = weeklyData.length > 0 ? Math.max(5, ...weeklyData.map(d => Math.max(d.intake, d.goal))) : 5;

  if (!mounted) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="text-gray-600">Loading...</div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 bg-gradient-to-br from-blue-50 to-cyan-50 relative overflow-hidden">
      {/* Background Water Droplets */}
      {mounted && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {dropletPositions.map((droplet, i) => (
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
      )}
      
      {/* Header */}
      <div className="w-full max-w-4xl mb-6 sm:mb-8 relative z-10">
        <Link 
          href="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-3 sm:mb-4 transition-colors text-sm sm:text-base"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Home
        </Link>
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-dancing-script text-blue-600 text-center mb-2 px-4">
          Weekly Stats
        </h1>
        <p className="text-gray-600 text-center text-sm sm:text-base px-4">
          Your water drinking habits for this week (Sunday - Saturday)
        </p>
      </div>

      {/* Stats Card */}
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 relative z-20">
        {/* Bar Chart */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 text-center">
            Daily Water Intake
          </h2>
          
          <div className="flex items-end justify-between gap-2 sm:gap-3 md:gap-4 h-64 sm:h-72 md:h-80 mb-4 overflow-x-auto pb-2">
            {weeklyData.length > 0 ? weeklyData.map((day, index) => {
              // Calculate bar height based on intake with better scaling
              // Each liter gets more visual space
              const intakePercentage = maxIntake > 0 ? (day.intake / maxIntake) * 100 : 0;
              const goalPercentage = maxIntake > 0 ? (day.goal / maxIntake) * 100 : 0;
              const reachedGoal = day.intake >= day.goal;
              
              // Ensure bars start from the same bottom point
              // Minimum height of 5% if there's any intake, otherwise 0
              const barHeight = day.intake > 0 ? Math.max(intakePercentage, 5) : 0;

              return (
                <div key={day.date} className="flex-1 flex flex-col items-center min-w-[50px] sm:min-w-[60px] h-full">
                  {/* Bar Container - all bars start at the same bottom */}
                  <div className="relative w-full h-full flex flex-col justify-end">
                    {/* Goal Line Indicator - optional, can be shown */}
                    {goalPercentage > 0 && goalPercentage <= 100 && day.intake > 0 && (
                    <div
                        className="absolute left-0 right-0 border-t-2 border-dashed border-blue-300 opacity-60 z-10"
                      style={{
                          bottom: `${Math.min(goalPercentage, 100)}%`,
                      }}
                        title={`Goal: ${day.goal}L`}
                    />
                    )}
                    
                    {/* Actual Bar - all start from bottom */}
                    {day.intake > 0 ? (
                      <div
                        className="relative w-full rounded-t-lg transition-all duration-500 shadow-lg border-2 border-blue-500"
                        style={{
                          height: `${barHeight}%`,
                          minHeight: '20px',
                          background: 'linear-gradient(to top, #1e3a8a 0%, #2563eb 25%, #3b82f6 50%, #60a5fa 75%, #93c5fd 100%)',
                        }}
                      >
                        {/* Value Label on Bar */}
                        <div className="absolute -top-7 sm:-top-8 left-1/2 transform -translate-x-1/2 text-xs sm:text-sm font-bold text-blue-900 whitespace-nowrap bg-white px-2 py-1 rounded-md shadow-md border-2 border-blue-200 z-20">
                          {day.intake.toFixed(1)}L
                        </div>
                      </div>
                    ) : (
                      <div
                        className="relative w-full rounded-t-lg border-2 border-gray-200 bg-gray-50"
                        style={{
                          height: '2px',
                          minHeight: '2px',
                        }}
                        title="No water intake recorded"
                      />
                    )}
                  </div>
                  
                  {/* Day Label */}
                  <div className="mt-3 text-center w-full">
                    <div className="text-xs sm:text-sm font-bold text-gray-800">
                      {getDayAbbreviation(day.date)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      Goal: {day.goal}L
                    </div>
                    {day.intake > 0 && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        {day.intake.toFixed(1)}L
                      </div>
                    )}
                    {reachedGoal && day.intake > 0 && (
                      <div className="text-xs text-blue-600 font-bold mt-1">
                        ✓ Goal Met
                      </div>
                    )}
                  </div>
                </div>
              );
            }) : (
              <div className="w-full text-center text-gray-500 py-8">
                No data available yet. Start tracking your water intake on the home page!
              </div>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-200">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-blue-600">
              {weeklyData.filter(d => d.intake >= d.goal).length}
            </div>
            <div className="text-sm sm:text-base text-gray-600 mt-1">Days Goal Met</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-blue-600">
              {weeklyData.reduce((sum, d) => sum + d.intake, 0).toFixed(1)}L
            </div>
            <div className="text-sm sm:text-base text-gray-600 mt-1">Total Water</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-blue-600">
              {(weeklyData.reduce((sum, d) => sum + d.intake, 0) / 7).toFixed(1)}L
            </div>
            <div className="text-sm sm:text-base text-gray-600 mt-1">Daily Average</div>
          </div>
        </div>
      </div>
    </main>
  );
}


