import { GoogleGenerativeAI } from '@google/generative-ai';

// Retrieve API key from localStorage or env
export function getApiKey() {
  const localKey = localStorage.getItem('ecoquest_gemini_api_key');
  if (localKey && localKey.trim() !== '' && localKey !== 'null' && localKey !== 'undefined' && !localKey.includes('your_')) {
    return localKey.trim();
  }
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (envKey && envKey.trim() !== '' && envKey !== 'null' && envKey !== 'undefined' && !envKey.includes('your_')) {
    return envKey.trim();
  }
  return '';
}

export function saveApiKey(key) {
  if (key) {
    localStorage.setItem('ecoquest_gemini_api_key', key);
  } else {
    localStorage.removeItem('ecoquest_gemini_api_key');
  }
}

// === LOCAL RULE-BASED MOCK COOPERATIVE ===

const MOCK_MISSIONS = {
  transport: [
    { title: "Walk or bike for short trips (< 3 km)", category: "transport", points: 50, co2Saved: "4.5 kg", desc: "Leave the car behind for small errands this week." },
    { title: "Take public transit instead of driving", category: "transport", points: 60, co2Saved: "6.2 kg", desc: "Use a bus, train, or subway for your commute at least once." },
    { title: "Carpool with a friend or colleague", category: "transport", points: 40, co2Saved: "3.8 kg", desc: "Share a ride to school, work, or an event." },
    { title: "Check tire pressure for efficiency", category: "transport", points: 30, co2Saved: "2.1 kg", desc: "Keeping tires properly inflated improves fuel economy." }
  ],
  energy: [
    { title: "Unplug standby electronics at night", category: "energy", points: 40, co2Saved: "2.5 kg", desc: "Phantom loads count! Unplug chargers, TVs, and appliances." },
    { title: "Wash laundry in cold water", category: "energy", points: 30, co2Saved: "1.8 kg", desc: "Heating water accounts for 90% of washing machine energy." },
    { title: "Air-dry your clothes this week", category: "energy", points: 50, co2Saved: "3.5 kg", desc: "Skip the electric dryer and use a clothesline or rack." },
    { title: "Turn off lights in empty rooms", category: "energy", points: 20, co2Saved: "1.2 kg", desc: "Consistently turn off lights when leaving any room." }
  ],
  diet: [
    { title: "Try a fully plant-based day (Vegan)", category: "diet", points: 60, co2Saved: "8.0 kg", desc: "Eat zero animal products (meat, dairy, eggs) for 24 hours." },
    { title: "Prepare a Meatless Monday meal", category: "diet", points: 40, co2Saved: "5.0 kg", desc: "Substitute animal protein with beans, lentils, or tofu." },
    { title: "Buy only locally sourced produce", category: "diet", points: 40, co2Saved: "3.0 kg", desc: "Support local farmers and reduce food transport emissions." },
    { title: "Reduce food waste: plan your meals", category: "diet", points: 30, co2Saved: "2.5 kg", desc: "Plan meals and eat leftovers to prevent organic waste." }
  ],
  waste: [
    { title: "Ditch single-use plastic cups & bottles", category: "waste", points: 40, co2Saved: "1.5 kg", desc: "Use a reusable bottle or mug everywhere you go." },
    { title: "Sort and recycle all paper, glass & plastic", category: "waste", points: 40, co2Saved: "2.0 kg", desc: "Avoid throwing recyclable items in the general trash." },
    { title: "Compost food scraps for the week", category: "waste", points: 50, co2Saved: "3.2 kg", desc: "Separate organic waste to avoid methane production in landfills." },
    { title: "Carry reusable bags for grocery shopping", category: "waste", points: 30, co2Saved: "1.1 kg", desc: "Refuse single-use plastic bags at checkout." }
  ]
};

const MOCK_ANSWERS = [
  { keywords: ['hello', 'hi', 'hey'], response: "Hello there, Eco Adventurer! 🌿 I am your **EcoQuest Coach**. I'm here to help you understand your carbon footprint and complete sustainability missions. How can I help you save the planet today? (Tip: Enter your Gemini API key in the bottom-right settings for real-time AI reasoning!)" },
  { keywords: ['diet', 'food', 'vegan', 'meat'], response: "Changing what you eat is one of the fastest ways to cut your carbon footprint! 🍎 Going vegan for a single day saves about 8 kg of CO2, while choosing chicken over beef reduces emissions by 80%. What plant-based meals do you enjoy?" },
  { keywords: ['transport', 'car', 'drive', 'bike'], response: "Transportation makes up a huge portion of personal emissions! 🚗 Every kilometer traveled in a gas vehicle releases substantial CO2. Taking public transit, carpooling, or walking/cycling for trips under 3 km will make a massive dent in your footprint." },
  { keywords: ['energy', 'electricity', 'plug', 'lights'], response: "Reducing home energy use helps both your wallet and the earth! 💡 Unplugging 'vampire appliances' (like chargers, micromoves, and TV consoles) can reduce your electrical base load by up to 10%. Also, air-drying clothes prevents dryer energy waste entirely." },
  { keywords: ['recycle', 'waste', 'plastic', 'compost'], response: "Recycling is good, but reducing waste is even better! ♻️ Organic waste in landfills decomposes anaerobically, creating methane—a greenhouse gas 25x more potent than CO2. Composting and avoiding single-use plastics are your best defense." },
  { keywords: ['streak', 'points', 'points', 'mission'], response: "Completing weekly missions earns you points and extends your streak! 🔥 Keeping your streak active unlocks achievements and badges, proving your dedication. Go to the **Missions** page and check off tasks to see it in action!" }
];

function generateLocalMissions(profile) {
  // Sort profile categories by carbon footprint contribution
  const breakdown = profile.breakdown || { transport: 5, energy: 3, diet: 2, waste: 1 };
  const sortedCategories = Object.keys(breakdown).sort((a, b) => breakdown[b] - breakdown[a]);
  
  const selectedMissions = [];
  
  // Pick one mission from each of the top 3 highest footprint categories
  for (let i = 0; i < 3; i++) {
    const category = sortedCategories[i] || 'transport';
    const list = MOCK_MISSIONS[category] || MOCK_MISSIONS.transport;
    // Pick a random mission from the category
    const randomIndex = Math.floor(Math.random() * list.length);
    const baseMission = list[randomIndex];
    
    selectedMissions.push({
      id: `${category}_${Date.now()}_${i}`,
      title: baseMission.title,
      category: baseMission.category,
      points: baseMission.points,
      co2Saved: baseMission.co2Saved,
      desc: baseMission.desc,
      completed: false
    });
  }
  
  return selectedMissions;
}

function getLocalCoachResponse(userMessage) {
  const query = userMessage.toLowerCase();
  for (const item of MOCK_ANSWERS) {
    if (item.keywords.some(kw => query.includes(kw))) {
      return item.response;
    }
  }
  return "That's a great question! 🌍 Sustainability has many layers. You can reduce your impact by walking more, reducing home energy base load, minimizing food waste, or choosing plant-based meals. \n\n*Configure your Gemini API key in the settings panel (gear icon) to unlock smart, customized AI responses!*";
}

// === GEMINI AI INTEGRATION ===

export async function generateWeeklyMissionsAI(profile) {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.log("No Gemini API key. Generating missions locally.");
    return generateLocalMissions(profile);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `
      You are the backend engine for EcoQuest AI. The user has an annual carbon footprint of ${profile.total} tons of CO2.
      Their footprint breakdown is:
      - Transport: ${profile.breakdown.transport} tons CO2/year
      - Energy: ${profile.breakdown.energy} tons CO2/year
      - Diet: ${profile.breakdown.diet} tons CO2/year
      - Waste/Recycling: ${profile.breakdown.waste} tons CO2/year

      Note: The user prefers metric measurements (distance in kilometers - km) and Indian currency (Rupees - INR/₹) for suggestions. Please ensure generated missions align with these preferences where applicable.

      Generate 3 specific, actionable weekly missions tailored to help them reduce emissions. 
      Focus on their highest footprint categories.
      
      Respond ONLY with a JSON array of 3 missions. Do NOT include markdown code blocks, backticks, or any conversational text.
      Each mission object must have this exact structure:
      {
        "id": "unique_string_id",
        "title": "Short catchy title of mission",
        "category": "transport" | "energy" | "diet" | "waste",
        "points": number (between 20 and 80 based on effort),
        "co2Saved": "Estimate e.g. 5.4 kg",
        "desc": "Detailed instruction of how to complete it",
        "completed": false
      }
    `;

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();
    
    // Clean up markdown block styling if present
    if (text.startsWith('```')) {
      text = text.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
    }
    
    const missions = JSON.parse(text);
    if (Array.isArray(missions) && missions.length === 3) {
      return missions;
    }
    throw new Error("Invalid output format from AI");
  } catch (error) {
    console.error("Gemini AI failed to generate missions, falling back to local generator:", error);
    return generateLocalMissions(profile);
  }
}

function cleanHistoryForGemini(messageHistory) {
  // 1. Filter out system messages and map to Gemini role structures
  const mapped = messageHistory
    .filter(m => m.sender === 'user' || m.sender === 'coach')
    .map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

  // 2. Build alternating sequence starting with 'user'
  const clean = [];
  let expectedRole = 'user'; // Gemini conversations must start with 'user'

  for (const msg of mapped) {
    if (msg.role === expectedRole) {
      clean.push(msg);
      expectedRole = expectedRole === 'user' ? 'model' : 'user';
    } else {
      // Merge consecutive same-role message parts
      if (clean.length > 0 && msg.role === clean[clean.length - 1].role) {
        clean[clean.length - 1].parts[0].text += '\n' + msg.parts[0].text;
      }
    }
  }

  // 3. Since the live message sent to sendMessage() is from 'user',
  // the history in startChat must end with a 'model' message.
  while (clean.length > 0 && clean[clean.length - 1].role === 'user') {
    clean.pop();
  }

  return clean;
}

export async function getCoachResponseAI(messageHistory, profile, userMessage) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return getLocalCoachResponse(userMessage);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Clean and alternate history correctly
    const formattedHistory = cleanHistoryForGemini(messageHistory);

    // Insert user info into a system prompt
    const systemPrompt = `
      You are EcoQuest Coach, a friendly AI sustainability mentor.
      
      User Profile & Carbon Footprint:
      - Total Footprint: ${profile.total} tons of CO2/year
      - Breakdown: Transport: ${profile.breakdown.transport}t, Energy: ${profile.breakdown.energy}t, Diet: ${profile.breakdown.diet}t, Waste: ${profile.breakdown.waste}t
      
      Guiding Principles:
      1. Conversational Relevance: Do NOT print their entire carbon footprint score or breakdown in every message. Only mention specific breakdown numbers when directly relevant to answering their question or when they ask for a footprint summary.
      2. Natural Memory: Respond naturally to the conversation history. Do not repeat introductions or re-introduce yourself if you have already done so in the history.
      3. Preferences: Natively use metric measurements (distance in kilometers - km) and Indian currency (Rupees - INR/₹) in all suggestions.
      4. Tone: Encouraging, gamified, friendly, and practical. Use emojis. Keep answers concise (1-3 small paragraphs). Always format responses in clean Markdown.
    `;

    // System instruction belongs in getGenerativeModel config in newer SDKs
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt
    });

    const chat = model.startChat({
      history: formattedHistory
    });

    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  } catch (error) {
    console.error("Gemini AI failed to generate coach response, falling back to local agent:", error);
    return getLocalCoachResponse(userMessage) + "\n\n*(Note: Gemini API request encountered an error, using fallback response)*";
  }
}
