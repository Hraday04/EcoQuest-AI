/**
 * Carbon Footprint Calculation Utility - Phase 2
 * Maps 13 categorical onboarding answers to granular CO2 emissions in tons/year.
 */

export function calculateCarbonFootprint(answers) {
  const {
    q1_transMode = 'car',
    q2_dailyDist = '10to20',
    q3_flights = '0',
    q4_diet = 'mixed',
    q5_eatOut = '1to2',
    q6_ppl = '2to3',
    q7_electricity = 'average',
    q8_efficiency = 'some',
    q9_shopping = 'monthly',
    q10_recycling = 'often'
  } = answers;

  // 1. TRANSPORT CALCULATION
  // Estimate daily distance in km
  let dailyKm = 15;
  switch (q2_dailyDist) {
    case 'under5': dailyKm = 3; break;
    case '5to10': dailyKm = 7.5; break;
    case '10to20': dailyKm = 15; break;
    case '20to50': dailyKm = 35; break;
    case 'over50': dailyKm = 75; break;
  }

  // Emission factor (kg CO2 per km)
  let modeFactor = 0.22; // gas car default
  switch (q1_transMode) {
    case 'walking':
    case 'bicycle':
      modeFactor = 0.0;
      break;
    case 'transit':
      modeFactor = 0.04;
      break;
    case 'motorcycle':
      modeFactor = 0.09;
      break;
    case 'car':
      modeFactor = 0.20;
      break;
    case 'mixed':
      modeFactor = 0.12;
      break;
  }

  const yearlyKm = dailyKm * 365;
  let transportScore = (yearlyKm * modeFactor) / 1000; // convert kg to tons

  // Flights emissions
  let flightsScore = 0;
  switch (q3_flights) {
    case '0': flightsScore = 0; break;
    case '1to2': flightsScore = 1.2; break;
    case '3to5': flightsScore = 3.5; break;
    case '6to10': flightsScore = 7.5; break;
    case 'over10': flightsScore = 15.0; break;
  }
  const totalTransport = transportScore + flightsScore;

  // 2. FOOD CALCULATION
  let dietScore = 2.5;
  switch (q4_diet) {
    case 'vegan': dietScore = 0.8; break;
    case 'vegetarian': dietScore = 1.3; break;
    case 'mostlyVeg': dietScore = 1.7; break;
    case 'mixed': dietScore = 2.4; break;
    case 'heavyMeat': dietScore = 3.6; break;
  }

  let eatOutScore = 0.3;
  switch (q5_eatOut) {
    case 'rarely': eatOutScore = 0.1; break;
    case '1to2': eatOutScore = 0.3; break;
    case '3to5': eatOutScore = 0.6; break;
    case 'daily': eatOutScore = 1.2; break;
  }
  const totalFood = dietScore + eatOutScore;

  // 3. HOME ENERGY CALCULATION
  let electricityScore = 2.8;
  switch (q7_electricity) {
    case 'low': electricityScore = 1.2; break;
    case 'average': electricityScore = 2.8; break;
    case 'high': electricityScore = 5.2; break;
    case 'veryHigh': electricityScore = 8.5; break;
  }

  // Sharing factor based on household size (per-capita footprint share)
  let pplFactor = 0.7;
  switch (q6_ppl) {
    case '1': pplFactor = 1.0; break;
    case '2to3': pplFactor = 0.7; break;
    case '4to5': pplFactor = 0.55; break;
    case 'over5': pplFactor = 0.45; break;
  }

  // Energy efficiency discount/premium
  let efficiencyFactor = 0.95;
  switch (q8_efficiency) {
    case 'mostly': efficiencyFactor = 0.8; break;
    case 'some': efficiencyFactor = 0.95; break;
    case 'few': efficiencyFactor = 1.1; break;
    case 'unsure': efficiencyFactor = 1.05; break;
  }
  const totalEnergy = electricityScore * pplFactor * efficiencyFactor;

  // 4. CONSUMPTION & WASTE CALCULATION
  let shoppingScore = 1.0;
  switch (q9_shopping) {
    case 'rarely': shoppingScore = 0.4; break;
    case 'monthly': shoppingScore = 1.0; break;
    case 'fewWeeks': shoppingScore = 1.8; break;
    case 'frequently': shoppingScore = 3.2; break;
  }

  let recyclingScore = -0.2;
  switch (q10_recycling) {
    case 'always': recyclingScore = -0.5; break;
    case 'often': recyclingScore = -0.2; break;
    case 'sometimes': recyclingScore = 0.0; break;
    case 'never': recyclingScore = 0.3; break;
  }
  const totalWaste = Math.max(0.1, shoppingScore + recyclingScore);

  const total = totalTransport + totalFood + totalEnergy + totalWaste;

  return {
    total: parseFloat(total.toFixed(2)),
    breakdown: {
      transport: parseFloat(totalTransport.toFixed(2)),
      energy: parseFloat(totalEnergy.toFixed(2)),
      diet: parseFloat(totalFood.toFixed(2)),
      waste: parseFloat(totalWaste.toFixed(2))
    },
    compareWithAverage: {
      user: parseFloat(total.toFixed(2)),
      nationalAverage: 16.0
    }
  };
}
