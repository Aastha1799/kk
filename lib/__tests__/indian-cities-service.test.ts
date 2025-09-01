import { describe, it, expect, beforeEach } from 'vitest'
import { IndianCitiesService, type IndianCity } from '../indian-cities-service'

describe('IndianCitiesService', () => {
  let service: IndianCitiesService

  beforeEach(() => {
    service = new IndianCitiesService()
  })

  describe('searchCities', () => {
    it('should return all cities when query is empty', async () => {
      const result = await service.searchCities('')
      expect(result).toHaveLength(20) // Default limit
      expect(result[0]).toHaveProperty('city')
      expect(result[0]).toHaveProperty('state')
      expect(result[0]).toHaveProperty('tier')
    })

    it('should return exact matches with highest score', async () => {
      const result = await service.searchCities('Mumbai')
      expect(result[0].city).toBe('Mumbai')
      expect(result[0].state).toBe('Maharashtra')
      expect(result[0].tier).toBe('tier-1')
    })

    it('should handle case-insensitive search', async () => {
      const result = await service.searchCities('mumbai')
      expect(result[0].city).toBe('Mumbai')
    })

    it('should find cities by partial match', async () => {
      const result = await service.searchCities('Mum')
      expect(result.some(city => city.city === 'Mumbai')).toBe(true)
    })

    it('should find cities by state name', async () => {
      const result = await service.searchCities('Maharashtra')
      expect(result.some(city => city.state === 'Maharashtra')).toBe(true)
    })

    it('should find cities by alias', async () => {
      const result = await service.searchCities('Bombay')
      expect(result.some(city => city.city === 'Mumbai')).toBe(true)
    })

    it('should respect the limit parameter', async () => {
      const result = await service.searchCities('a', 5)
      expect(result.length).toBeLessThanOrEqual(5)
    })

    it('should prioritize tier-1 cities in results', async () => {
      const result = await service.searchCities('a')
      const tier1Cities = result.filter(city => city.tier === 'tier-1')
      const tier2Cities = result.filter(city => city.tier === 'tier-2')
      
      // Tier-1 cities should appear before tier-2 cities with similar names
      if (tier1Cities.length > 0 && tier2Cities.length > 0) {
        const firstTier1Index = result.findIndex(city => city.tier === 'tier-1')
        const firstTier2Index = result.findIndex(city => city.tier === 'tier-2')
        expect(firstTier1Index).toBeLessThan(firstTier2Index)
      }
    })

    it('should return empty array for non-existent cities', async () => {
      const result = await service.searchCities('NonExistentCity123')
      expect(result).toHaveLength(0)
    })
  })

  describe('getCityByName', () => {
    it('should find city by exact name', async () => {
      const result = await service.getCityByName('Mumbai')
      expect(result).not.toBeNull()
      expect(result?.city).toBe('Mumbai')
      expect(result?.state).toBe('Maharashtra')
    })

    it('should find city by exact name with state', async () => {
      const result = await service.getCityByName('Mumbai', 'Maharashtra')
      expect(result).not.toBeNull()
      expect(result?.city).toBe('Mumbai')
      expect(result?.state).toBe('Maharashtra')
    })

    it('should find city by alias', async () => {
      const result = await service.getCityByName('Bombay')
      expect(result).not.toBeNull()
      expect(result?.city).toBe('Mumbai')
    })

    it('should handle case-insensitive search', async () => {
      const result = await service.getCityByName('mumbai')
      expect(result).not.toBeNull()
      expect(result?.city).toBe('Mumbai')
    })

    it('should return null for non-existent city', async () => {
      const result = await service.getCityByName('NonExistentCity')
      expect(result).toBeNull()
    })

    it('should return null when city exists but state does not match', async () => {
      const result = await service.getCityByName('Mumbai', 'WrongState')
      expect(result).toBeNull()
    })
  })

  describe('getCitiesByTier', () => {
    it('should return tier-1 cities', async () => {
      const result = await service.getCitiesByTier('tier-1')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(city => city.tier === 'tier-1')).toBe(true)
      expect(result.some(city => city.city === 'Mumbai')).toBe(true)
    })

    it('should return tier-2 cities', async () => {
      const result = await service.getCitiesByTier('tier-2')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(city => city.tier === 'tier-2')).toBe(true)
    })

    it('should return tier-3 cities', async () => {
      const result = await service.getCitiesByTier('tier-3')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(city => city.tier === 'tier-3')).toBe(true)
    })
  })

  describe('getAllStates', () => {
    it('should return all Indian states', async () => {
      const result = await service.getAllStates()
      expect(result.length).toBeGreaterThan(25) // India has 28+ states/UTs
      expect(result[0]).toHaveProperty('name')
      expect(result[0]).toHaveProperty('code')
      expect(result[0]).toHaveProperty('capital')
    })

    it('should include major states', async () => {
      const result = await service.getAllStates()
      const stateNames = result.map(state => state.name)
      expect(stateNames).toContain('Maharashtra')
      expect(stateNames).toContain('Karnataka')
      expect(stateNames).toContain('Tamil Nadu')
    })
  })

  describe('getCitiesByState', () => {
    it('should return cities for a given state', async () => {
      const result = await service.getCitiesByState('Maharashtra')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(city => city.state === 'Maharashtra')).toBe(true)
      expect(result.some(city => city.city === 'Mumbai')).toBe(true)
    })

    it('should handle case-insensitive state search', async () => {
      const result = await service.getCitiesByState('maharashtra')
      expect(result.length).toBeGreaterThan(0)
      expect(result.every(city => city.state === 'Maharashtra')).toBe(true)
    })

    it('should return empty array for non-existent state', async () => {
      const result = await service.getCitiesByState('NonExistentState')
      expect(result).toHaveLength(0)
    })
  })

  describe('cityToLocationData', () => {
    it('should convert IndianCity to LocationData format', () => {
      const city: IndianCity = {
        id: 'mumbai-maharashtra',
        city: 'Mumbai',
        state: 'Maharashtra',
        tier: 'tier-1',
        population: 12442373,
        isCapital: false
      }

      const result = service.cityToLocationData(city)
      expect(result).toEqual({
        city: 'Mumbai',
        state: 'Maharashtra',
        tier: 'tier-1',
        displayName: 'Mumbai, Maharashtra'
      })
    })
  })

  describe('searchLocations', () => {
    it('should return LocationData format', async () => {
      const result = await service.searchLocations('Mumbai')
      expect(result.length).toBeGreaterThan(0)
      expect(result[0]).toHaveProperty('city')
      expect(result[0]).toHaveProperty('state')
      expect(result[0]).toHaveProperty('tier')
      expect(result[0]).toHaveProperty('displayName')
      expect(result[0].displayName).toBe('Mumbai, Maharashtra')
    })
  })

  describe('getTierStatistics', () => {
    it('should return tier distribution statistics', async () => {
      const result = await service.getTierStatistics()
      expect(result).toHaveProperty('tier-1')
      expect(result).toHaveProperty('tier-2')
      expect(result).toHaveProperty('tier-3')
      expect(typeof result['tier-1']).toBe('number')
      expect(typeof result['tier-2']).toBe('number')
      expect(typeof result['tier-3']).toBe('number')
      expect(result['tier-1']).toBeGreaterThan(0)
      expect(result['tier-2']).toBeGreaterThan(0)
      expect(result['tier-3']).toBeGreaterThan(0)
    })
  })

  describe('validateLocation', () => {
    it('should return true for valid city-state combination', async () => {
      const result = await service.validateLocation('Mumbai', 'Maharashtra')
      expect(result).toBe(true)
    })

    it('should return false for invalid city-state combination', async () => {
      const result = await service.validateLocation('Mumbai', 'Karnataka')
      expect(result).toBe(false)
    })

    it('should return false for non-existent city', async () => {
      const result = await service.validateLocation('NonExistentCity', 'Maharashtra')
      expect(result).toBe(false)
    })

    it('should handle case-insensitive validation', async () => {
      const result = await service.validateLocation('mumbai', 'maharashtra')
      expect(result).toBe(true)
    })
  })

  describe('data integrity', () => {
    it('should have cities with required fields', async () => {
      const cities = await service.searchCities('', 100)
      cities.forEach(city => {
        expect(city).toHaveProperty('id')
        expect(city).toHaveProperty('city')
        expect(city).toHaveProperty('state')
        expect(city).toHaveProperty('tier')
        expect(['tier-1', 'tier-2', 'tier-3']).toContain(city.tier)
      })
    })

    it('should have unique city IDs', async () => {
      const cities = await service.searchCities('', 100)
      const ids = cities.map(city => city.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should have valid tier classifications', async () => {
      const tier1Cities = await service.getCitiesByTier('tier-1')
      const tier2Cities = await service.getCitiesByTier('tier-2')
      const tier3Cities = await service.getCitiesByTier('tier-3')
      
      // Tier-1 should have major metros
      const tier1Names = tier1Cities.map(city => city.city)
      expect(tier1Names).toContain('Mumbai')
      expect(tier1Names).toContain('Delhi')
      expect(tier1Names).toContain('Bangalore')
      
      // All tiers should have cities
      expect(tier1Cities.length).toBeGreaterThan(0)
      expect(tier2Cities.length).toBeGreaterThan(0)
      expect(tier3Cities.length).toBeGreaterThan(0)
    })
  })
})