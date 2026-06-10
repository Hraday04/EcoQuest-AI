import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateCarbonFootprint } from '../utils/carbonCalc';
import { 
  Car, Zap, Apple, Trash2, Leaf, 
  ChevronRight, ChevronLeft, Sparkles, HelpCircle, 
  Plane, ShoppingBag, Target, Star, Award
} from 'lucide-react';

export default function Onboarding() {
  const { user, saveOnboarding } = useApp();
  const [step, setStep] = useState(1); // Steps 1 to 5
  const [answers, setAnswers] = useState({
    q1_transMode: 'car',
    q2_dailyDist: '10to20',
    q3_flights: '0',
    q4_diet: 'mixed',
    q5_eatOut: '1to2',
    q6_ppl: '2to3',
    q7_electricity: 'average',
    q8_efficiency: 'some',
    q9_shopping: 'monthly',
    q10_recycling: 'often',
    q11_motivation: 'environment',
    q12_effort: 'moderate',
    q13_habitToImprove: 'food'
  });

  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);

  const updateAnswer = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step === 4) {
      // Calculate footprint and go to results step
      setCalculating(true);
      setStep(5);
      setTimeout(() => {
        const score = calculateCarbonFootprint(answers);
        setResult(score);
        setCalculating(false);
      }, 1500);
    } else {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleFinish = () => {
    if (result) {
      // Pass answers along with the calculated score so they can be saved
      saveOnboarding(answers, result);
    }
  };

  return (
    <div className="onboarding-container" style={{ maxWidth: '720px' }}>
      <div className="glass-card onboarding-card" style={{ padding: '2.5rem' }}>
        
        {/* Progress Tracker */}
        {step < 5 && (
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: '500' }}>
              <span>Step {step} of 4</span>
              <span>
                {step === 1 && 'Transportation 🚗'}
                {step === 2 && 'Diet & Dining 🍽️'}
                {step === 3 && 'Household Energy ⚡'}
                {step === 4 && 'Consumption & Goals 🛍️🎯'}
              </span>
            </div>
            <div className="progress-track" style={{ margin: 0 }}>
              <div className="progress-bar" style={{ width: `${(step / 4) * 100}%` }}></div>
            </div>
          </div>
        )}

        {/* ================= STEP 1: TRANSPORTATION ================= */}
        {step === 1 && (
          <div className="form-step">
            <h2 className="step-title">Transportation 🚗</h2>
            <p className="step-subtitle">Tell us about how you commute and travel.</p>

            {/* Q1: Primary Mode */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                1. What is your primary mode of transportation?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {[
                  { id: 'walking', label: 'Walking', icon: '🚶‍♂️' },
                  { id: 'bicycle', label: 'Bicycle', icon: '🚲' },
                  { id: 'transit', label: 'Public Transport', icon: '🚌' },
                  { id: 'motorcycle', label: 'Motorcycle', icon: '🏍️' },
                  { id: 'car', label: 'Car', icon: '🚗' },
                  { id: 'mixed', label: 'Mixed', icon: '🔄' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q1_transMode === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q1_transMode', opt.id)}
                    style={{ padding: '1rem 0.5rem', borderRadius: '12px' }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{opt.icon}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', display: 'block', marginTop: '0.25rem' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Q2: Daily Distance */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                2. How far do you travel daily?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                {[
                  { id: 'under5', label: '< 5 km' },
                  { id: '5to10', label: '5–10 km' },
                  { id: '10to20', label: '10–20 km' },
                  { id: '20to50', label: '20–50 km' },
                  { id: 'over50', label: '> 50 km' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q2_dailyDist === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q2_dailyDist', opt.id)}
                    style={{ padding: '0.75rem 0.25rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Q3: Flights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Plane size={16} /> 3. How many flights do you take each year?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                {[
                  { id: '0', label: '0' },
                  { id: '1to2', label: '1–2' },
                  { id: '3to5', label: '3–5' },
                  { id: '6to10', label: '6–10' },
                  { id: 'over10', label: '10+' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q3_flights === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q3_flights', opt.id)}
                    style={{ padding: '0.75rem 0.25rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: FOOD ================= */}
        {step === 2 && (
          <div className="form-step">
            <h2 className="step-title">Food & Dining 🍽️</h2>
            <p className="step-subtitle">Explain your eating and food ordering habits.</p>

            {/* Q4: Diet */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                4. What best describes your diet?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: '1fr' }}>
                {[
                  { id: 'vegan', label: 'Vegan', desc: '100% plant-based food, zero animal products', icon: '🥗' },
                  { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat, seafood or poultry, includes dairy/eggs', icon: '🧀' },
                  { id: 'mostlyVeg', label: 'Mostly Vegetarian', desc: 'Occasionally eats poultry or fish, low red meat', icon: '🥗🍗' },
                  { id: 'mixed', label: 'Mixed / Average', desc: 'Balanced meat, dairy, vegetables, grains', icon: '🍗🍇' },
                  { id: 'heavyMeat', label: 'Heavy Meat Consumption', desc: 'Frequent red meat, poultry, or dairy daily', icon: '🥩' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q4_diet === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q4_diet', opt.id)}
                    style={{ flexDirection: 'row', textAlign: 'left', gap: '1.25rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px' }}
                  >
                    <span style={{ fontSize: '2rem' }}>{opt.icon}</span>
                    <div>
                      <span className="option-title" style={{ display: 'block', fontSize: '0.9rem' }}>{opt.label}</span>
                      <span className="option-desc" style={{ fontSize: '0.75rem' }}>{opt.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Q5: Eat out frequency */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                5. How often do you eat outside or order food?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[
                  { id: 'rarely', label: 'Rarely', desc: 'Mostly home cooked' },
                  { id: '1to2', label: '1–2 times/wk', desc: 'Weekend treats' },
                  { id: '3to5', label: '3–5 times/wk', desc: 'Frequent takeout' },
                  { id: 'daily', label: 'Daily', desc: 'Order almost daily' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q5_eatOut === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q5_eatOut', opt.id)}
                    style={{ padding: '0.75rem 0.25rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 3: HOME ENERGY ================= */}
        {step === 3 && (
          <div className="form-step">
            <h2 className="step-title">Household Energy ⚡</h2>
            <p className="step-subtitle">Details about your household energy scale and appliances.</p>

            {/* Q6: People in household */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                6. How many people live in your household?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[
                  { id: '1', label: '1 person', icon: '👤' },
                  { id: '2to3', label: '2–3 people', icon: '👥' },
                  { id: '4to5', label: '4–5 people', icon: '👨‍👩‍👧‍👦' },
                  { id: 'over5', label: '5+ people', icon: '🏢' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q6_ppl === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q6_ppl', opt.id)}
                    style={{ padding: '1rem 0.5rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{opt.icon}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', display: 'block', marginTop: '0.25rem' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Q7: Electricity usage */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                7. How would you describe your electricity usage?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[
                  { id: 'low', label: 'Low', desc: 'No AC, minimal appliances' },
                  { id: 'average', label: 'Average', desc: 'Moderate AC, normal use' },
                  { id: 'high', label: 'High', desc: 'Heavy AC, water heaters, dryer' },
                  { id: 'veryHigh', label: 'Very High', desc: 'Multiple high-draw systems' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q7_electricity === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q7_electricity', opt.id)}
                    style={{ padding: '1rem 0.25rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Q8: Energy efficient appliances */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.95rem' }}>
                8. Do you use energy-efficient appliances (LEDs, inverter AC, 5-star rating)?
              </label>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[
                  { id: 'mostly', label: 'Mostly', icon: '✅' },
                  { id: 'some', label: 'Some', icon: '➖' },
                  { id: 'few', label: 'Very Few', icon: '❌' },
                  { id: 'unsure', label: 'Not Sure', icon: '❓' }
                ].map(opt => (
                  <div 
                    key={opt.id}
                    className={`option-card ${answers.q8_efficiency === opt.id ? 'selected' : ''}`}
                    onClick={() => updateAnswer('q8_efficiency', opt.id)}
                    style={{ padding: '1rem 0.25rem', borderRadius: '10px' }}
                  >
                    <span style={{ fontSize: '1rem' }}>{opt.icon}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block', marginTop: '0.25rem' }}>{opt.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 4: CONSUMPTION & GOALS ================= */}
        {step === 4 && (
          <div className="form-step">
            <h2 className="step-title">Consumption & Goals 🛍️🎯</h2>
            <p className="step-subtitle">Help us customize your quests and coach motivations.</p>

            <div style={{ maxHeight: '450px', overflowY: 'auto', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Q9: Buy new gadgets/clothes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShoppingBag size={14} /> 9. How often do you buy new clothes or gadgets?
                </label>
                <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {[
                    { id: 'rarely', label: 'Rarely' },
                    { id: 'monthly', label: 'Monthly' },
                    { id: 'fewWeeks', label: 'Every few wks' },
                    { id: 'frequently', label: 'Frequently' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      className={`option-card ${answers.q9_shopping === opt.id ? 'selected' : ''}`}
                      onClick={() => updateAnswer('q9_shopping', opt.id)}
                      style={{ padding: '0.65rem 0.25rem', borderRadius: '8px' }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Q10: Recycle */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem' }}>
                  10. How often do you recycle or segregate waste?
                </label>
                <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {[
                    { id: 'always', label: 'Always' },
                    { id: 'often', label: 'Often' },
                    { id: 'sometimes', label: 'Sometimes' },
                    { id: 'never', label: 'Never' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      className={`option-card ${answers.q10_recycling === opt.id ? 'selected' : ''}`}
                      onClick={() => updateAnswer('q10_recycling', opt.id)}
                      style={{ padding: '0.65rem 0.25rem', borderRadius: '8px' }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Q11: Motivation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Target size={14} /> 11. What motivates you most?
                </label>
                <div className="option-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {[
                    { id: 'money', label: 'Saving Money' },
                    { id: 'environment', label: 'Helping Earth' },
                    { id: 'habits', label: 'Building Habits' },
                    { id: 'friends', label: 'Comp Friends' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      className={`option-card ${answers.q11_motivation === opt.id ? 'selected' : ''}`}
                      onClick={() => updateAnswer('q11_motivation', opt.id)}
                      style={{ padding: '0.65rem 0.25rem', borderRadius: '8px' }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Q12: Effort */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem' }}>
                  12. How much effort are you willing to put in?
                </label>
                <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  {[
                    { id: 'easy', label: 'Easy changes' },
                    { id: 'moderate', label: 'Moderate changes' },
                    { id: 'significant', label: 'Significant shifts' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      className={`option-card ${answers.q12_effort === opt.id ? 'selected' : ''}`}
                      onClick={() => updateAnswer('q12_effort', opt.id)}
                      style={{ padding: '0.65rem 0.25rem', borderRadius: '8px' }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Q13: Secret Sauce Question */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                <label style={{ fontWeight: '700', color: 'var(--streak-gold-light)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Star size={14} /> 13. Which habit would you like to improve first?
                </label>
                <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  {[
                    { id: 'transport', label: 'Transportation' },
                    { id: 'electricity', label: 'Electricity Use' },
                    { id: 'food', label: 'Food Choices' },
                    { id: 'shopping', label: 'Shopping Habits' },
                    { id: 'waste', label: 'Waste Management' }
                  ].map((opt, idx) => (
                    <div 
                      key={opt.id}
                      className={`option-card ${answers.q13_habitToImprove === opt.id ? 'selected' : ''}`}
                      onClick={() => updateAnswer('q13_habitToImprove', opt.id)}
                      style={{ 
                        padding: '0.65rem 0.25rem', 
                        borderRadius: '8px',
                        gridColumn: idx === 3 || idx === 4 ? 'span 1.5' : 'span 1'
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= STEP 5: CALCULATING & RESULTS ================= */}
        {step === 5 && (
          <div className="form-step text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
            {calculating ? (
              <>
                <div className="typing-indicator" style={{ transform: 'scale(2)', margin: '2rem 0' }}>
                  <div className="typing-dot" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                  <div className="typing-dot" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                  <div className="typing-dot" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                </div>
                <h2 className="step-title">Calculating Carbon Footprint...</h2>
                <p style={{ color: 'var(--text-muted)' }}>Assessing transportation metrics, dietary lifecycle emissions, and home utilities...</p>
              </>
            ) : (
              result && (
                <>
                  <div className="avatar" style={{ width: '80px', height: '80px', background: 'rgba(16, 185, 129, 0.15)', border: '2px solid var(--primary-light)' }}>
                    <Leaf size={40} className="primary-light" style={{ color: 'var(--primary-light)' }} />
                  </div>
                  <h2 className="step-title">Calculation Complete! 📊</h2>
                  
                  <div style={{ margin: '1rem 0' }}>
                    <span className="footprint-number">{result.total}</span>
                    <div className="footprint-unit">Tons of CO2 / year</div>
                  </div>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '480px', lineHeight: '1.5' }}>
                    {result.total < 10 
                      ? "Great job! Your carbon footprint is below the national average. You're already doing awesome, let's optimize it even further!"
                      : "Your footprint is currently around the average. By doing small, consistent actions every week, we can significantly reduce your impact!"}
                  </p>

                  <div className="footprint-compare-bar" style={{ width: '100%', maxWidth: '400px' }}>
                    <div className="bar-label">
                      <span>Your Footprint</span>
                      <span style={{ fontWeight: '700' }}>{result.total} tons</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill user" style={{ width: `${Math.min(100, (result.total / 24) * 100)}%` }}></div>
                    </div>

                    <div className="bar-label" style={{ marginTop: '0.5rem' }}>
                      <span>US Average</span>
                      <span style={{ fontWeight: '700' }}>16.0 tons</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill average" style={{ width: `${(16.0 / 24) * 100}%` }}></div>
                    </div>
                  </div>

                  <div className="streak-container" style={{ width: '100%', maxWidth: '400px', background: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.15)' }}>
                    <div className="flame-icon">🔥</div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: '700', color: '#fff', fontSize: '0.95rem' }}>+100 Points Awarded!</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Onboarding reward. Badge 'Pioneer' unlocked.</div>
                    </div>
                  </div>

                  <button className="btn btn-primary" onClick={handleFinish} style={{ width: '100%', maxWidth: '400px', justifyContent: 'center', marginTop: '1rem' }}>
                    Access Dashboard & Weekly Missions
                  </button>
                </>
              )
            )}
          </div>
        )}

        {/* Buttons navigation */}
        {step < 5 && (
          <div className="btn-row">
            <button 
              className="btn btn-secondary" 
              onClick={handleBack}
              disabled={step === 1}
            >
              <ChevronLeft size={16} /> Back
            </button>
            <button className="btn btn-primary" onClick={handleNext}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
