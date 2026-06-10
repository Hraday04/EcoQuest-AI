import React, { createContext, useContext, useState, useEffect } from 'react';
import { authOperations, dbOperations } from '../services/firebase';
import { generateWeeklyMissionsAI, getCoachResponseAI } from '../services/gemini';
import confetti from 'canvas-confetti';

const AppContext = createContext();

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('dashboard');
  const [profile, setProfile] = useState({
    isOnboarded: false,
    answers: {},
    carbonScore: {
      total: 0,
      breakdown: { transport: 0, energy: 0, diet: 0, waste: 0 },
      compareWithAverage: { user: 0, nationalAverage: 16 }
    },
    points: 0,
    streak: 0,
    lastCompletedDate: null,
    badges: []
  });
  const [missions, setMissions] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [coachTyping, setCoachTyping] = useState(false);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = authOperations.onAuthStateChanged(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        // Fetch profile and chat from database
        try {
          // Fetch userData and chatHistory concurrently to speed up login / initialization
          const [userData, chatData] = await Promise.all([
            dbOperations.getUserData(authUser.uid),
            dbOperations.getChatHistory(authUser.uid)
          ]);

          if (userData) {
            setProfile(userData.profile || profile);
            setMissions(userData.missions || []);
            if (userData.profile?.isOnboarded) {
              setActiveView('dashboard');
            } else {
              setActiveView('onboarding');
            }
          } else {
            // New user, direct to onboarding
            setActiveView('onboarding');
          }

          if (chatData && chatData.length > 0) {
            setChatMessages(chatData);
          } else {
            // Seed initial greeting message
            const greeting = {
              id: 'init_msg',
              sender: 'coach',
              text: `Welcome to EcoQuest AI, ${authUser.displayName || 'Eco Adventurer'}! 🌍 I am your AI Sustainability Coach. I can help you find ways to reduce your carbon footprint, answer questions about eco-friendly habits, and cheer you on as you complete your missions. Let's make an impact together!`,
              timestamp: new Date().toISOString()
            };
            setChatMessages([greeting]);
            // Do not block the main auth loading state on saving initial chat history
            dbOperations.saveChatHistory(authUser.uid, [greeting]).catch(err => {
              console.warn("Failed to save initial greeting:", err);
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        // Reset states
        setProfile({
          isOnboarded: false,
          answers: {},
          carbonScore: {
            total: 0,
            breakdown: { transport: 0, energy: 0, diet: 0, waste: 0 },
            compareWithAverage: { user: 0, nationalAverage: 16 }
          },
          points: 0,
          streak: 0,
          lastCompletedDate: null,
          badges: []
        });
        setMissions([]);
        setChatMessages([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Helpers to check & award achievements (badges)
  const checkBadges = (points, streak, badgesList) => {
    const updated = [...badgesList];
    
    if (!updated.includes('onboarded')) {
      updated.push('onboarded');
    }
    if (points >= 150 && !updated.includes('eco_novice')) {
      updated.push('eco_novice');
      triggerBadgeCelebration();
    }
    if (points >= 500 && !updated.includes('carbon_slayer')) {
      updated.push('carbon_slayer');
      triggerBadgeCelebration();
    }
    if (streak >= 3 && !updated.includes('streak_warrior')) {
      updated.push('streak_warrior');
      triggerBadgeCelebration();
    }
    if (streak >= 7 && !updated.includes('eco_champion')) {
      updated.push('eco_champion');
      triggerBadgeCelebration();
    }
    return updated;
  };

  const triggerBadgeCelebration = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // 2. Action Operations
  const signUp = async (name, email, password) => {
    setLoading(true);
    try {
      await authOperations.signUpWithEmail(name, email, password);
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    try {
      await authOperations.signInWithEmail(email, password);
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const login = async () => {
    setLoading(true);
    try {
      await authOperations.loginAnonymously();
    } catch (err) {
      console.error("Auth login failed:", err);
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authOperations.logout();
    } catch (err) {
      console.error("Auth logout failed:", err);
      setLoading(false);
    }
  };

  const saveOnboarding = async (answers, carbonScore) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const startingPoints = 100;
      const initialBadges = ['onboarded'];
      
      const newProfile = {
        isOnboarded: true,
        answers,
        carbonScore,
        points: startingPoints,
        streak: 0,
        lastCompletedDate: null,
        badges: initialBadges
      };

      // Generate first weekly missions based on their carbon profile
      const newMissions = await generateWeeklyMissionsAI(carbonScore);

      setProfile(newProfile);
      setMissions(newMissions);
      setActiveView('dashboard');

      // Sync to db
      await dbOperations.saveUserData(user.uid, {
        profile: newProfile,
        missions: newMissions
      });
    } catch (error) {
      console.error("Failed to save onboarding:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleMission = async (missionId) => {
    if (!user) return;

    let missionPoints = 0;
    let completedState = false;

    const updatedMissions = missions.map(m => {
      if (m.id === missionId) {
        completedState = !m.completed;
        missionPoints = m.points;
        return { ...m, completed: completedState };
      }
      return m;
    });

    setMissions(updatedMissions);

    // Calculate new points and streaks
    let newPoints = profile.points;
    let newStreak = profile.streak;
    let newLastCompletedDate = profile.lastCompletedDate;

    if (completedState) {
      newPoints += missionPoints;
      
      // Streak Calculation
      const todayStr = new Date().toISOString().split('T')[0];
      if (newLastCompletedDate === null) {
        newStreak = 1;
        newLastCompletedDate = todayStr;
      } else {
        const lastDate = new Date(newLastCompletedDate);
        const todayDate = new Date(todayStr);
        const diffTime = Math.abs(todayDate - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          newStreak += 1;
          newLastCompletedDate = todayStr;
        } else if (diffDays > 1) {
          newStreak = 1;
          newLastCompletedDate = todayStr;
        } else if (diffDays === 0) {
          newLastCompletedDate = todayStr;
        }
      }

      // Fire confetti
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });
    } else {
      newPoints = Math.max(0, newPoints - missionPoints);
    }

    const updatedBadges = checkBadges(newPoints, newStreak, profile.badges);

    const newProfile = {
      ...profile,
      points: newPoints,
      streak: newStreak,
      lastCompletedDate: newLastCompletedDate,
      badges: updatedBadges
    };

    setProfile(newProfile);

    // Save to DB
    await dbOperations.saveUserData(user.uid, {
      profile: newProfile,
      missions: updatedMissions
    });
  };

  const refreshWeeklyMissions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const newMissions = await generateWeeklyMissionsAI(profile.carbonScore);
      setMissions(newMissions);
      await dbOperations.saveUserData(user.uid, {
        missions: newMissions
      });

      const sysMsg = {
        id: `sys_${Date.now()}`,
        sender: 'system',
        text: "Weekly sustainability missions regenerated successfully!",
        timestamp: new Date().toISOString()
      };
      const updatedMessages = [...chatMessages, sysMsg];
      setChatMessages(updatedMessages);
      await dbOperations.saveChatHistory(user.uid, updatedMessages);
    } catch (error) {
      console.error("Failed to refresh missions:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessageToCoach = async (text) => {
    if (!user || !text.trim()) return;

    const userMsg = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setCoachTyping(true);

    try {
      const replyText = await getCoachResponseAI(updatedMessages, profile.carbonScore, text);
      
      const coachMsg = {
        id: `coach_${Date.now()}`,
        sender: 'coach',
        text: replyText,
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...updatedMessages, coachMsg];
      setChatMessages(finalMessages);
      
      await dbOperations.saveChatHistory(user.uid, finalMessages);
    } catch (error) {
      console.error("Failed to get coach response:", error);
    } finally {
      setCoachTyping(false);
    }
  };

  const value = {
    user,
    loading,
    activeView,
    setActiveView,
    profile,
    missions,
    chatMessages,
    coachTyping,
    signUp,
    signIn,
    login,
    logout,
    saveOnboarding,
    toggleMission,
    refreshWeeklyMissions,
    sendMessageToCoach
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}
