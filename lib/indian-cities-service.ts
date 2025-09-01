import citiesData from './data/indian-cities.json'

export interface IndianCity {
  id: string
  city: string
  state: string
  tier: 'tier-1' | 'tier-2' | 'tier-3'
  population?: number
  isCapital?: boolean
  aliases?: string[]
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface IndianState {
  name: string
  code: string
  capital: string
}

export interface LocationData {
  city: string
  state: string
  tier: 'tier-1' | 'tier-2' | 'tier-3'
  displayName: string
}

export class IndianCitiesService {
  private cities: IndianCity[]
  private states: IndianState[]

  constructor() {
    this.cities = citiesData.cities as IndianCity[]
    this.states = citiesData.states as IndianState[]
  }

  /**
   * Search cities by query string with fuzzy matching
   */
  async searchCities(query: string, limit: number = 20): Promise<IndianCity[]> {
    if (!query || query.trim().length === 0) {
      return this.cities.slice(0, limit)
    }

    const normalizedQuery = query.toLowerCase().trim()
    
    // Score-based fuzzy matching
    const scoredCities = this.cities.map(city => {
      let score = 0
      
      // Exact match gets highest score
      if (city.city.toLowerCase() === normalizedQuery) {
        score += 100
      }
      
      // City name starts with query
      if (city.city.toLowerCase().startsWith(normalizedQuery)) {
        score += 50
      }
      
      // City name contains query
      if (city.city.toLowerCase().includes(normalizedQuery)) {
        score += 25
      }
      
      // State name matches
      if (city.state.toLowerCase().includes(normalizedQuery)) {
        score += 25
      }
      
      // Alias matches
      if (city.aliases) {
        for (const alias of city.aliases) {
          if (alias.toLowerCase().includes(normalizedQuery)) {
            score += 20
            break
          }
        }
      }
      
      // Boost score for tier-1 cities (more relevant)
      if (city.tier === 'tier-1') {
        score += 5
      }
      
      return { city, score }
    })
    
    // Filter out cities with low scores and sort by score
    return scoredCities
      .filter(item => item.score > 20)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.city)
  }

  /**
   * Get city by exact name match
   */
  async getCityByName(city: string, state?: string): Promise<IndianCity | null> {
    const normalizedCity = city.toLowerCase().trim()
    const normalizedState = state?.toLowerCase().trim()
    
    const found = this.cities.find(c => {
      const cityMatch = c.city.toLowerCase() === normalizedCity ||
                       (c.aliases && c.aliases.some(alias => alias.toLowerCase() === normalizedCity))
      
      if (!normalizedState) {
        return cityMatch
      }
      
      return cityMatch && c.state.toLowerCase() === normalizedState
    })
    
    return found || null
  }

  /**
   * Get cities by tier classification
   */
  async getCitiesByTier(tier: 'tier-1' | 'tier-2' | 'tier-3'): Promise<IndianCity[]> {
    return this.cities.filter(city => city.tier === tier)
  }

  /**
   * Get all states
   */
  async getAllStates(): Promise<IndianState[]> {
    return [...this.states]
  }

  /**
   * Get cities by state
   */
  async getCitiesByState(stateName: string): Promise<IndianCity[]> {
    const normalizedState = stateName.toLowerCase().trim()
    return this.cities.filter(city => city.state.toLowerCase() === normalizedState)
  }

  /**
   * Convert city to LocationData format
   */
  cityToLocationData(city: IndianCity): LocationData {
    return {
      city: city.city,
      state: city.state,
      tier: city.tier,
      displayName: `${city.city}, ${city.state}`
    }
  }

  /**
   * Search and return LocationData format
   */
  async searchLocations(query: string, limit: number = 20): Promise<LocationData[]> {
    const cities = await this.searchCities(query, limit)
    return cities.map(city => this.cityToLocationData(city))
  }

  /**
   * Get tier statistics
   */
  async getTierStatistics(): Promise<Record<string, number>> {
    const stats = {
      'tier-1': 0,
      'tier-2': 0,
      'tier-3': 0
    }
    
    this.cities.forEach(city => {
      stats[city.tier]++
    })
    
    return stats
  }

  /**
   * Validate if a location exists
   */
  async validateLocation(city: string, state: string): Promise<boolean> {
    const found = await this.getCityByName(city, state)
    return found !== null
  }
}

// Export singleton instance
export const indianCitiesService = new IndianCitiesService()