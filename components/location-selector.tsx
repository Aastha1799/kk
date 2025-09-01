'use client'

import * as React from 'react'
import { useState, useEffect, useRef, useCallback } from 'react'
import { ChevronDown, MapPin, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { indianCitiesService, type LocationData } from '@/lib/indian-cities-service'

interface LocationSelectorProps {
  value?: LocationData | null
  onChange: (location: LocationData | null) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  showTierFilter?: boolean
  allowedTiers?: ('tier-1' | 'tier-2' | 'tier-3')[]
}

const TIER_COLORS = {
  'tier-1': 'bg-green-100 text-green-800 border-green-200',
  'tier-2': 'bg-blue-100 text-blue-800 border-blue-200',
  'tier-3': 'bg-orange-100 text-orange-800 border-orange-200'
} as const

const TIER_LABELS = {
  'tier-1': 'Tier 1',
  'tier-2': 'Tier 2', 
  'tier-3': 'Tier 3'
} as const

export function LocationSelector({
  value,
  onChange,
  placeholder = "Search for a city...",
  disabled = false,
  className,
  showTierFilter = false,
  allowedTiers = ['tier-1', 'tier-2', 'tier-3']
}: LocationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<LocationData[]>([])
  const [loading, setLoading] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [selectedTierFilter, setSelectedTierFilter] = useState<('tier-1' | 'tier-2' | 'tier-3')[]>(allowedTiers)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const optionRefs = useRef<(HTMLDivElement | null)[]>([])

  const debounce = useCallback(function<T extends (...args: unknown[]) => void>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout | null = null
    
    return (...args: Parameters<T>) => {
      if (timeout) {
        clearTimeout(timeout)
      }
      timeout = setTimeout(() => func(...args), wait)
    }
  }, [])

  // Filter results by selected tiers
  const filterResultsByTier = useCallback((results: LocationData[]) => {
    return results.filter(location => selectedTierFilter.includes(location.tier))
  }, [selectedTierFilter])

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      if (!query.trim()) {
        // Show popular cities when no query
        const popularCities = await indianCitiesService.searchCities('', 10)
        const locationData = popularCities.map(city => indianCitiesService.cityToLocationData(city))
        setSearchResults(filterResultsByTier(locationData))
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const results = await indianCitiesService.searchLocations(query, 20)
        setSearchResults(filterResultsByTier(results))
      } catch (error) {
        console.error('Error searching cities:', error)
        setSearchResults([])
      } finally {
        setLoading(false)
      }
    }, 300),
    [filterResultsByTier, debounce]
  )

  // Load initial popular cities
  useEffect(() => {
    const loadInitialCities = async () => {
      try {
        const popularCities = await indianCitiesService.searchCities('', 10)
        const locationData = popularCities.map(city => indianCitiesService.cityToLocationData(city))
        setSearchResults(filterResultsByTier(locationData))
      } catch (error) {
        console.error('Error loading initial cities:', error)
      }
    }
    
    loadInitialCities()
  }, [selectedTierFilter, filterResultsByTier])

  // Handle search query changes
  useEffect(() => {
    if (isOpen) {
      setLoading(true)
      debouncedSearch(searchQuery)
    }
  }, [searchQuery, isOpen, debouncedSearch])

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsOpen(true)
        setHighlightedIndex(0)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (highlightedIndex >= 0 && searchResults[highlightedIndex]) {
          handleLocationSelect(searchResults[highlightedIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setHighlightedIndex(-1)
        inputRef.current?.blur()
        break
      case 'Tab':
        setIsOpen(false)
        setHighlightedIndex(-1)
        break
    }
  }

  // Scroll highlighted option into view
  useEffect(() => {
    if (highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      })
    }
  }, [highlightedIndex])

  // Handle location selection
  const handleLocationSelect = (location: LocationData) => {
    onChange(location)
    setSearchQuery('')
    setIsOpen(false)
    setHighlightedIndex(-1)
    inputRef.current?.blur()
  }

  // Handle clear selection
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(null)
    setSearchQuery('')
    setIsOpen(false)
    setHighlightedIndex(-1)
  }

  // Handle tier filter toggle
  const handleTierFilterToggle = (tier: 'tier-1' | 'tier-2' | 'tier-3') => {
    setSelectedTierFilter(prev => {
      const newFilter = prev.includes(tier) 
        ? prev.filter(t => t !== tier)
        : [...prev, tier]
      
      // Ensure at least one tier is always selected
      return newFilter.length === 0 ? [tier] : newFilter
    })
    setHighlightedIndex(-1)
  }

  // Handle input focus
  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true)
      if (searchResults.length === 0) {
        debouncedSearch('')
      }
    }
  }

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setHighlightedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn("relative w-full", className)}>
      {/* Input Field */}
      <div className="relative">
        <div className="relative flex items-center">
          <MapPin className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
          
          {value ? (
            // Selected location display
            <div className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 pl-10 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="truncate">{value.displayName}</span>
                <Badge 
                  variant="outline" 
                  className={cn("text-xs shrink-0", TIER_COLORS[value.tier])}
                >
                  {TIER_LABELS[value.tier]}
                </Badge>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-muted"
                  onClick={handleClear}
                  disabled={disabled}
                >
                  <X className="h-3 w-3" />
                  <span className="sr-only">Clear selection</span>
                </Button>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          ) : (
            // Search input
            <Input
              ref={inputRef}
              type="text"
              placeholder={placeholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              className="pl-10 pr-10"
              autoComplete="off"
              role="combobox"
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              aria-label="Search for a city"
            />
          )}
          
          {!value && (
            <div className="absolute right-3 flex items-center">
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
              ) : (
                <Search className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95"
          role="listbox"
          aria-label="City options"
        >
          {loading && searchResults.length === 0 ? (
            <div className="flex items-center justify-center py-6">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
              <span className="ml-2 text-sm text-muted-foreground">Searching cities...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              {searchQuery ? 'No cities found' : 'No cities available'}
            </div>
          ) : (
            <div className="p-1">
              {/* Tier Filter */}
              {showTierFilter && (
                <div className="px-2 py-2 border-b border-border mb-1">
                  <div className="text-xs font-medium text-muted-foreground mb-2">Filter by Tier</div>
                  <div className="flex gap-1">
                    {allowedTiers.map((tier) => (
                      <Button
                        key={tier}
                        type="button"
                        variant={selectedTierFilter.includes(tier) ? "default" : "outline"}
                        size="sm"
                        className={cn(
                          "h-6 px-2 text-xs",
                          selectedTierFilter.includes(tier) && TIER_COLORS[tier]
                        )}
                        onClick={() => handleTierFilterToggle(tier)}
                      >
                        {TIER_LABELS[tier]}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              
              {!searchQuery && (
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  {showTierFilter && selectedTierFilter.length < 3 
                    ? `${TIER_LABELS[selectedTierFilter[0]]} Cities` 
                    : 'Popular Cities'
                  }
                </div>
              )}
              {searchResults.map((location, index) => (
                <div
                  key={`${location.city}-${location.state}`}
                  ref={(el) => (optionRefs.current[index] = el)}
                  className={cn(
                    "relative flex cursor-pointer items-center justify-between rounded-sm px-2 py-2 text-sm outline-none transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    highlightedIndex === index && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => handleLocationSelect(location)}
                  role="option"
                  aria-selected={highlightedIndex === index}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{location.displayName}</span>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn("text-xs shrink-0", TIER_COLORS[location.tier])}
                  >
                    {TIER_LABELS[location.tier]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}