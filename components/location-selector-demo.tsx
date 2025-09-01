'use client'

import { useState } from 'react'
import { LocationSelector } from './location-selector'
import { LocationData } from '@/lib/indian-cities-service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function LocationSelectorDemo() {
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null)
  const [showTierFilter, setShowTierFilter] = useState(false)
  const [allowedTiers, setAllowedTiers] = useState<('tier-1' | 'tier-2' | 'tier-3')[]>(['tier-1', 'tier-2', 'tier-3'])

  const handleLocationChange = (location: LocationData | null) => {
    setSelectedLocation(location)
  }

  const toggleTierFilter = () => {
    setShowTierFilter(!showTierFilter)
  }

  const setTierFilter = (tiers: ('tier-1' | 'tier-2' | 'tier-3')[]) => {
    setAllowedTiers(tiers)
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Location Selector Demo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Controls */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Button
                variant={showTierFilter ? "default" : "outline"}
                size="sm"
                onClick={toggleTierFilter}
              >
                {showTierFilter ? "Hide" : "Show"} Tier Filter
              </Button>
            </div>

            {showTierFilter && (
              <div className="space-y-2">
                <div className="text-sm font-medium">Allowed Tiers:</div>
                <div className="flex gap-2">
                  <Button
                    variant={allowedTiers.length === 3 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTierFilter(['tier-1', 'tier-2', 'tier-3'])}
                  >
                    All Tiers
                  </Button>
                  <Button
                    variant={allowedTiers.length === 1 && allowedTiers[0] === 'tier-1' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTierFilter(['tier-1'])}
                  >
                    Tier 1 Only
                  </Button>
                  <Button
                    variant={allowedTiers.length === 2 && allowedTiers.includes('tier-1') && allowedTiers.includes('tier-2') ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTierFilter(['tier-1', 'tier-2'])}
                  >
                    Tier 1 & 2
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Location Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Location:</label>
            <LocationSelector
              value={selectedLocation}
              onChange={handleLocationChange}
              placeholder="Search for a city..."
              showTierFilter={showTierFilter}
              allowedTiers={allowedTiers}
            />
          </div>

          {/* Selected Location Display */}
          {selectedLocation && (
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <div className="text-sm font-medium">Selected Location:</div>
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedLocation.displayName}</span>
                <Badge 
                  variant="outline" 
                  className={
                    selectedLocation.tier === 'tier-1' 
                      ? 'bg-green-100 text-green-800 border-green-200'
                      : selectedLocation.tier === 'tier-2'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-orange-100 text-orange-800 border-orange-200'
                  }
                >
                  {selectedLocation.tier === 'tier-1' ? 'Tier 1' : 
                   selectedLocation.tier === 'tier-2' ? 'Tier 2' : 'Tier 3'}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                City: {selectedLocation.city} | State: {selectedLocation.state}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="text-sm text-muted-foreground space-y-1">
            <p><strong>Features to test:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Search for cities by typing (e.g., &quot;Mumbai&quot;, &quot;Delhi&quot;, &quot;Jaipur&quot;)</li>
              <li>Use keyboard navigation (Arrow keys, Enter, Escape)</li>
              <li>Toggle tier filter to see filtering in action</li>
              <li>Try different tier combinations</li>
              <li>Clear selection and search again</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}