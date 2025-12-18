"use client";

import { useState, useEffect } from "react";

const WATER_AMOUNTS = [
  { label: "250ml", value: 0.25 },
  { label: "500ml", value: 0.5 },
  { label: "800ml", value: 0.8 },
  { label: "1L", value: 1.0 },
];

const GOALS = [1, 2, 3, 4, 5];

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

  // Load from localStorage on mount
  useEffect(() => {
    const savedGoal = localStorage.getItem("water-tracker-goal");
    const savedIntake = localStorage.getItem("water-tracker-intake");
    const savedCelebration = localStorage.getItem("water-tracker-celebration");
    
    if (savedGoal) {
      setGoal(Number(savedGoal));
    }
    if (savedIntake) {
      setCurrentIntake(Number(savedIntake));
    }
    if (savedCelebration === "true") {
      setHasShownCelebration(true);
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem("water-tracker-goal", goal.toString());
  }, [goal]);

  useEffect(() => {
    localStorage.setItem("water-tracker-intake", currentIntake.toString());
  }, [currentIntake]);

  const addWater = (amountInLiters: number) => {
    const previousIntake = currentIntake;
    const newIntake = previousIntake + amountInLiters;
    setCurrentIntake(newIntake);
    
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
    setCurrentIntake(0);
    setShowCelebration(false);
    setHasShownCelebration(false);
    localStorage.removeItem("water-tracker-celebration");
  };

  const progressPercentage = (currentIntake / goal) * 100;

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8 relative">
      {/* Celebration Modal */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fadeIn">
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
          <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-4 text-center animate-scaleIn">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-blue-600 mb-4">Congratulations!</h2>
            <p className="text-lg text-gray-700 mb-6">
              You completed your goal! If you want to drink more water, perhaps start a new goal.
            </p>
            <button
              onClick={() => setShowCelebration(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* Title */}
      <h1 className="text-6xl md:text-7xl font-dancing-script text-blue-600 mb-8 text-center">
        Water Tracker
      </h1>

      {/* Goal Selector */}
      <div className="mb-8">
        <p className="text-gray-700 text-lg mb-4 text-center font-semibold">
          Daily Goal:
        </p>
        <div className="flex gap-4 justify-center">
          {GOALS.map((goalValue) => (
            <button
              key={goalValue}
              onClick={() => handleGoalChange(goalValue)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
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
      <div className="mb-12 w-full max-w-md">
        <div className={`rounded-2xl shadow-xl p-8 relative transition-all duration-500 ${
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
          <div className="text-center mb-6 relative z-30">
            <p className="text-3xl font-bold text-gray-800">
              {currentIntake.toFixed(2)} / {goal} L
            </p>
            <p className={`mt-2 font-semibold ${
              progressPercentage >= 100 ? "text-green-600" : "text-gray-500"
            }`}>
              {progressPercentage.toFixed(1)}% {progressPercentage >= 100 ? "Complete!" : "Complete"}
            </p>
          </div>

          {/* Jug Container - Wrapper to contain overflow */}
          <div className="relative mx-auto z-20" style={{ width: '192px', height: '256px' }}>
            {/* Jug Visual */}
            <div className="relative w-48 bg-gray-100 rounded-b-3xl rounded-t-lg border-4 border-blue-300 overflow-visible" style={{ height: '256px' }}>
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
                  <span className="absolute -left-12 text-xs text-blue-600 font-bold">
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
                      <span className={`absolute -left-12 text-xs font-semibold ${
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
            className="absolute bottom-4 right-4 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 hover:scale-105 active:scale-95 text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Water Amount Buttons */}
      <div className="w-full max-w-md">
        <p className="text-gray-700 text-lg mb-4 text-center font-semibold">
          Add Water:
        </p>
        <div className="grid grid-cols-2 gap-4">
          {WATER_AMOUNTS.map((amount) => (
            <button
              key={amount.label}
              onClick={() => addWater(amount.value)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {amount.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

