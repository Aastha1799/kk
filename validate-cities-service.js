// Simple validation script for the Indian Cities Service
const fs = require('fs');
const path = require('path');

// Check if the JSON file exists and is valid
try {
  const citiesDataPath = path.join(__dirname, 'lib/data/indian-cities.json');
  const citiesData = JSON.parse(fs.readFileSync(citiesDataPath, 'utf8'));
  
  console.log('✅ Cities JSON file is valid');
  console.log(`📊 Total cities: ${citiesData.cities.length}`);
  console.log(`📊 Total states: ${citiesData.states.length}`);
  
  // Check tier distribution
  const tierStats = {
    'tier-1': 0,
    'tier-2': 0,
    'tier-3': 0
  };
  
  citiesData.cities.forEach(city => {
    if (tierStats[city.tier] !== undefined) {
      tierStats[city.tier]++;
    }
  });
  
  console.log('📊 Tier distribution:');
  console.log(`   Tier 1: ${tierStats['tier-1']} cities`);
  console.log(`   Tier 2: ${tierStats['tier-2']} cities`);
  console.log(`   Tier 3: ${tierStats['tier-3']} cities`);
  
  // Validate required fields
  const requiredFields = ['id', 'city', 'state', 'tier'];
  let validationErrors = 0;
  
  citiesData.cities.forEach((city, index) => {
    requiredFields.forEach(field => {
      if (!city[field]) {
        console.error(`❌ City at index ${index} missing required field: ${field}`);
        validationErrors++;
      }
    });
    
    if (!['tier-1', 'tier-2', 'tier-3'].includes(city.tier)) {
      console.error(`❌ City at index ${index} has invalid tier: ${city.tier}`);
      validationErrors++;
    }
  });
  
  if (validationErrors === 0) {
    console.log('✅ All cities have valid data structure');
  } else {
    console.log(`❌ Found ${validationErrors} validation errors`);
  }
  
  // Check for major cities
  const majorCities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];
  const foundMajorCities = citiesData.cities.filter(city => 
    majorCities.includes(city.city) || 
    (city.aliases && city.aliases.some(alias => majorCities.includes(alias)))
  );
  
  console.log(`✅ Found ${foundMajorCities.length}/${majorCities.length} major cities`);
  foundMajorCities.forEach(city => {
    console.log(`   - ${city.city}, ${city.state} (${city.tier})`);
  });
  
} catch (error) {
  console.error('❌ Error validating cities data:', error.message);
  process.exit(1);
}

console.log('\n🎉 Cities database validation completed successfully!');