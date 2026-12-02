import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { supabase } from '@/integrations/supabase/client';
import { Occurrence, OccurrenceType } from '@/types/database';
import { useAuth } from '@/contexts/auth-context';
import { useHaptic } from '@/hooks/use-haptic';
import { useToast } from '@/hooks/use-toast';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, MapPin, Navigation, TrendingUp, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';

// Coordenadas de Picos - PI
const PICOS_CENTER: [number, number] = [-7.0771, -41.4669];

const occurrenceColors = {
  accident: '#EF4444',
  infrastructure: '#10B981',
  traffic: '#F59E0B',
  other: '#3B82F6',
};

const occurrenceLabels = {
  accident: 'Acidente',
  infrastructure: 'Infraestrutura',
  traffic: 'Engarrafamento',
  other: 'Outros',
};

const createCustomIcon = (color: string) => {
  return L.icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
        <path fill="${color}" stroke="white" stroke-width="2" d="M16 0C7.163 0 0 7.163 0 16c0 8.837 16 24 16 24s16-15.163 16-24C32 7.163 24.837 0 16 0z"/>
        <circle cx="16" cy="16" r="6" fill="white"/>
      </svg>
    `)}`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  });
};

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    city?: string;
  };
}

const timePeriods = [
  { value: 'all', label: 'Todos os horários' },
  { value: 'dawn', label: 'Madrugada (00h–06h)' },
  { value: 'morning', label: 'Manhã (06h–12h)' },
  { value: 'afternoon', label: 'Tarde (12h–18h)' },
  { value: 'night', label: 'Noite (18h–00h)' },
] as const;

type TimePeriod = typeof timePeriods[number]['value'];

const hourFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Fortaleza',
  hour: '2-digit',
  hourCycle: 'h23',
});

const getTimePeriod = (date: string): TimePeriod => {
  const hour = Number(hourFormatter.format(new Date(date)));

  if (hour < 6) return 'dawn';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';

  return 'night';
};

const normalizeNeighborhood = (value: string): string => {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
};

const Map = () => {
  const { user, isGuest } = useAuth();
  const haptic = useHaptic();
  const { toast } = useToast();
  const [occurrences, setOccurrences] = useState<Omit<Occurrence, 'user_id'>[]>([]);
  const [filteredTypes, setFilteredTypes] = useState<OccurrenceType[]>(['accident', 'infrastructure', 'traffic', 'other']);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [selectedPeriod, setSelectedPeriod] =
  useState<TimePeriod>('all');
  const [selectedNeighborhood, setSelectedNeighborhood] =
  useState('');

const [showAdvancedFilters, setShowAdvancedFilters] =
  useState(false);
  
  // Pull-to-refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const pullStartY = useRef<number | null>(null);
  const pullThreshold = 80; // Distância mínima para ativar refresh

  // Leaflet map refs
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const searchMarkerRef = useRef<L.Marker | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
 const fetchOccurrences = useCallback(async (showLoading = false) => {
  if (showLoading) {
    setIsRefreshing(true);
    haptic.light();
  }

  const { data, error } = await supabase
    .from('occurrences')
    .select('id, type, description, latitude, longitude, neighborhood, created_at, expires_at')
    .gt('expires_at', new Date().toISOString());

  if (!error && data) {
    setOccurrences(data);

    if (showLoading) {
      haptic.success();
    }
  }

  if (showLoading) {
    setIsRefreshing(false);
  }
}, [haptic]);

useEffect(() => {
  // Initialize Leaflet map
  if (!mapRef.current && mapContainerRef.current) {
    mapRef.current = L.map(mapContainerRef.current, {
      center: PICOS_CENTER,
      zoom: 14,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapRef.current);

    markersLayerRef.current = L.layerGroup().addTo(mapRef.current);
  }

  fetchOccurrences();

      let refreshTimer: ReturnType<typeof setTimeout> | null = null;
      let disposed = false;

      const scheduleRefresh = () => {
        if (disposed || refreshTimer !== null) return;

        refreshTimer = setTimeout(async () => {
          try {
            if (!disposed) {
              await fetchOccurrences();
            }
          } finally {
            refreshTimer = null;
          }
        }, 1000);
      };

      const channel = supabase
        .channel('viasegura-occurrences', {
          config: {
            private: false,
          },
        })
        .on(
          'broadcast',
          { event: 'occurrences_changed' },
          scheduleRefresh
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            scheduleRefresh();
          }
        });

        const expirationTimer = setInterval(
    scheduleRefresh,
    15000
  );

      return () => {
        disposed = true;

  if (refreshTimer !== null) {
    clearTimeout(refreshTimer);
  }

  clearInterval(expirationTimer);

  void supabase.removeChannel(channel);

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    }
  };
}, [fetchOccurrences]);

  const toggleFilter = (type: OccurrenceType) => {
    setFilteredTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const neighborhoods = new globalThis.Map<string, string>();

occurrences.forEach((occurrence) => {
  const name = occurrence.neighborhood?.trim();

  if (name) {
    const key = normalizeNeighborhood(name);

    if (!neighborhoods.has(key)) {
      neighborhoods.set(key, name);
    }
  }
});

const neighborhoodOptions = Array.from(
  neighborhoods.entries()
).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));

const filteredOccurrences = occurrences.filter((occurrence) => {
  const matchesType =
    filteredTypes.includes(occurrence.type);

  const matchesPeriod =
    selectedPeriod === 'all' ||
    getTimePeriod(occurrence.created_at) === selectedPeriod;

  const neighborhood = normalizeNeighborhood(
    occurrence.neighborhood || ''
  );

  const matchesNeighborhood =
    selectedNeighborhood === '' ||
    (
      selectedNeighborhood === '__unknown__'
        ? !neighborhood
        : neighborhood === selectedNeighborhood
    );

  return (
    matchesType &&
    matchesPeriod &&
    matchesNeighborhood
  );
});

const clearFilters = () => {
  setFilteredTypes([
    'accident',
    'infrastructure',
    'traffic',
    'other'
  ]);

  setSelectedPeriod('all');
  setSelectedNeighborhood('');
  haptic.light();
};

  const handleSearch = async () => {
    if (!searchQuery.trim() || !mapRef.current) return;

    setIsSearching(true);
    haptic.light();
    
    try {
      // Adiciona "Picos, PI" ao final da busca para melhorar resultados locais
      const searchTerm = `${searchQuery.trim()}, Picos, Piauí, Brasil`;
      
      // Usa proxy CORS público para contornar restrições
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&countrycodes=br&limit=5&addressdetails=1`;
      
      const response = await fetch(nominatimUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      const data: NominatimResult[] = await response.json();

      if (data && Array.isArray(data) && data.length > 0) {
        // Tenta encontrar resultado em Picos primeiro
        const picosResult = data.find((item) =>
          item.display_name?.toLowerCase().includes('picos') || 
          item.address?.city?.toLowerCase().includes('picos')
        ) || data[0];

        const { lat, lon, display_name } = picosResult;
        const position: [number, number] = [parseFloat(lat), parseFloat(lon)];

        // Valida coordenadas
        if (isNaN(position[0]) || isNaN(position[1])) {
          throw new Error('Coordenadas inválidas');
        }

        // Remove previous search marker if exists
        if (searchMarkerRef.current) {
          searchMarkerRef.current.remove();
        }

        // Create a custom icon for search result
        const searchIcon = L.icon({
          iconUrl: `data:image/svg+xml;base64,${btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
              <path fill="#3B82F6" stroke="white" stroke-width="2" d="M16 0C7.163 0 0 7.163 0 16c0 8.837 16 24 16 24s16-15.163 16-24C32 7.163 24.837 0 16 0z"/>
              <circle cx="16" cy="16" r="6" fill="white"/>
            </svg>
          `)}`,
          iconSize: [32, 40],
          iconAnchor: [16, 40],
          popupAnchor: [0, -40],
        });

        // Add search marker
        searchMarkerRef.current = L.marker(position, { icon: searchIcon })
          .addTo(mapRef.current)
          .bindPopup(`<div class="font-semibold text-sm">${escapeHtml(display_name)}</div>`)
          .openPopup();

        // Center map on result
        mapRef.current.setView(position, 16);
        
        haptic.success();
        toast({
          title: 'Local encontrado!',
          description: display_name,
        });
      } else {
        haptic.error();
        toast({
          title: 'Endereço não encontrado',
          description: 'Tente buscar por outro endereço em Picos',
          variant: 'destructive',
        });
      }
    } catch (error: unknown) {
      console.error('Erro ao buscar endereço:', error);
      haptic.error();
      
      toast({
        title: 'Erro ao buscar',
        description: 'Não foi possível buscar o endereço. Verifique sua conexão e tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const centerOnUser = () => {
  const map = mapRef.current;
  if (!map) return;

  if (!window.isSecureContext || !navigator.geolocation) {
    toast({
      title: 'Localização indisponível',
      description: 'Acesse pelo localhost ou HTTPS.',
      variant: 'destructive',
    });
    return;
  }

  haptic.light();

  navigator.geolocation.getCurrentPosition(
    (position) => {
      if (mapRef.current !== map) return;

      const userPosition: [number, number] = [
        position.coords.latitude,
        position.coords.longitude,
      ];

      const accuracy = position.coords.accuracy;

      // Remove a localização anterior
      userMarkerRef.current?.remove();
      accuracyCircleRef.current?.remove();

      // Círculo de precisão
      accuracyCircleRef.current = L.circle(userPosition, {
        radius: accuracy,
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.15,
        weight: 1,
        interactive: false,
      }).addTo(map);

      // Ponto azul da localização
      userMarkerRef.current = L.circleMarker(userPosition, {
        radius: 9,
        color: '#FFFFFF',
        weight: 3,
        fillColor: '#2563EB',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(
          `<strong>Você está aqui</strong><br>
          Precisão estimada: ${Math.round(accuracy)} metros`
        );

      // Centraliza e ajusta o zoom
      map.fitBounds(
        accuracyCircleRef.current.getBounds(),
        {
          padding: [60, 60],
          maxZoom: 18,
        }
      );

      haptic.success();

      toast({
        title: 'Localização encontrada!',
        description: `Precisão estimada: ${Math.round(accuracy)} metros.`,
      });
    },
    (error) => {
      if (mapRef.current !== map) return;

      let message = 'Não foi possível obter sua localização.';

      if (error.code === 1) {
        message = 'Permita o acesso à localização no navegador.';
      } else if (error.code === 2) {
        message = 'Sua localização está indisponível.';
      } else if (error.code === 3) {
        message = 'Tempo de espera excedido. Tente novamente.';
      }

      haptic.error();

      toast({
        title: 'Erro de localização',
        description: message,
        variant: 'destructive',
      });
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
};

  const getStats = () => {
    return {
      total: filteredOccurrences.length,
      byType: filteredTypes.reduce((acc, type) => {
        acc[type] = filteredOccurrences.filter(
            o => o.type === type
          ).length;
        return acc;
      }, {} as Record<OccurrenceType, number>)
    };
  };

  // Pull-to-refresh handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    // Verifica se o toque começou no topo da tela (primeiros 100px)
    const touchY = e.touches[0].clientY;
    if (touchY < 100) {
      pullStartY.current = touchY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (pullStartY.current === null || !isPulling) return;
    
    const currentY = e.touches[0].clientY;
    const distance = currentY - pullStartY.current;
    
    // Só permite pull para baixo
    if (distance > 0) {
      // Previne scroll padrão quando puxando
      if (distance > 10) {
        e.preventDefault();
      }
      
      // Limita a distância máxima
      const maxDistance = 120;
      const clampedDistance = Math.min(distance, maxDistance);
      setPullDistance(clampedDistance);
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= pullThreshold) {
      // Ativa o refresh
      fetchOccurrences(true);
    }
    
    // Reset
    setPullDistance(0);
    setIsPulling(false);
    pullStartY.current = null;
  };

  // Update markers when data or filters change
  useEffect(() => {
    if (!markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    filteredOccurrences.forEach((occurrence) => {
      const marker = L.marker([occurrence.latitude, occurrence.longitude] as L.LatLngExpression, {
        icon: createCustomIcon(occurrenceColors[occurrence.type]),
      });

      if (!isGuest) {
        marker.bindPopup(`
          <div class="space-y-2 p-2">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full" style="background-color: ${occurrenceColors[occurrence.type]}"></div>
              <h3 class="font-semibold text-base">${occurrenceLabels[occurrence.type]}</h3>
            </div>
            ${occurrence.description ? `<p class="text-sm text-muted-foreground leading-relaxed">${escapeHtml(occurrence.description)}</p>` : ''}${occurrence.neighborhood ? `
                  <p class="text-sm mt-2">
                    <strong>Bairro:</strong>
                    ${escapeHtml(occurrence.neighborhood)}
                  </p>
                ` : ''}
            <div class="flex items-center gap-1 text-xs text-muted-foreground pt-2 border-t">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>${new Date(occurrence.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        `, {
          className: 'custom-popup'
        });
      }

      marker.addTo(markersLayerRef.current!);
    });
  }, [filteredOccurrences, isGuest]);

  const pullProgress = Math.min(pullDistance / pullThreshold, 1);
  const shouldRefresh = pullDistance >= pullThreshold;

  return (
    <div className="fixed inset-0 w-full h-screen flex flex-col pb-20 bg-gradient-to-b from-background to-muted/20 safe-area-inset">
      <div 
        className="flex-1 relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: pullDistance > 0 ? `translateY(${pullDistance * 0.5}px)` : 'translateY(0)',
          transition: pullDistance === 0 ? 'transform 0.3s ease-out' : 'none',
        }}
      >
        {/* Pull-to-refresh indicator */}
        <div 
          className={cn(
            "absolute top-0 left-0 right-0 z-[1001] flex items-center justify-center transition-all duration-200",
            pullDistance > 0 || isRefreshing ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          style={{
            height: `${Math.max(pullDistance, 60)}px`,
            transform: `translateY(${-60 + Math.min(pullDistance, 60)}px)`,
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div 
              className={cn(
                "w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center shadow-lg transition-all duration-200",
                shouldRefresh && "scale-110"
              )}
              style={{
                transform: `rotate(${pullProgress * 360}deg) scale(${0.8 + pullProgress * 0.2})`,
              }}
            >
              {isRefreshing ? (
                <RefreshCw className="h-5 w-5 text-primary-foreground animate-spin" />
              ) : (
                <RefreshCw className="h-5 w-5 text-primary-foreground" />
              )}
            </div>
            {shouldRefresh && !isRefreshing && (
              <p className="text-xs font-medium text-primary animate-fade-in">
                Solte para atualizar
              </p>
            )}
            {isRefreshing && (
              <p className="text-xs font-medium text-primary animate-fade-in">
                Atualizando...
              </p>
            )}
          </div>
        </div>

        {/* Search Bar and Filters */}
        <div 
          className="absolute top-2 left-2 right-2 z-[1000] space-y-2 animate-fade-in safe-area-top"
          style={{
            transform: pullDistance > 0 ? `translateY(${Math.max(pullDistance - 60, 0)}px)` : 'translateY(0)',
            transition: pullDistance === 0 ? 'transform 0.3s ease-out' : 'none',
          }}
        >
          <div className="flex gap-2">
            <div className="flex-1 min-w-0 relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5 transition-colors pointer-events-none z-10" />
              <Input
                placeholder="Buscar endereço..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleSearchKeyPress}
                disabled={isSearching}
                className="pl-12 pr-4 bg-card/98 backdrop-blur-xl shadow-2xl border-2 border-border/50 h-12 rounded-2xl transition-all duration-200 focus:shadow-2xl focus:border-primary text-base touch-manipulation"
                inputMode="search"
              />
            </div>
            <Button 
              size="icon" 
              className="bg-gradient-primary text-primary-foreground hover:opacity-90 shadow-xl h-12 w-12 rounded-2xl transition-all duration-200 active:scale-95 touch-manipulation flex-shrink-0"
              onClick={handleSearch}
              disabled={isSearching || !searchQuery.trim()}
              aria-label="Buscar"
            >
              {isSearching ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-foreground border-t-transparent" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </Button>
            <Button
              size="icon"
              className="bg-blue-600 text-white hover:bg-blue-700 shadow-xl h-12 w-12 rounded-2xl transition-all duration-200 active:scale-95 touch-manipulation flex-shrink-0"
              onClick={centerOnUser}
              aria-label="Minha localização"
              title="Minha localização"
            >
              <Navigation className="h-5 w-5" />
            </Button>
          </div>

          {/* Filter Badges */}
          <div className="flex gap-2 flex-wrap">
            {(Object.keys(occurrenceLabels) as OccurrenceType[]).map(type => (
              <button
                key={type}
                onClick={() => toggleFilter(type)}
                className="px-4 py-2.5 rounded-full transition-all duration-200 active:scale-95 shadow-lg backdrop-blur-lg border-2 font-semibold text-sm touch-manipulation min-h-[44px]"
                style={{
                  backgroundColor: filteredTypes.includes(type) ? occurrenceColors[type] : 'hsl(var(--card) / 0.98)',
                  borderColor: occurrenceColors[type],
                  color: filteredTypes.includes(type) ? 'white' : occurrenceColors[type],
                }}
                aria-pressed={filteredTypes.includes(type)}
              >
                <span className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" />
                  {occurrenceLabels[type]}
                </span>
              </button>
            ))}
          </div>

                        {/* Filtro por horário */}
              <div className="bg-card/98 backdrop-blur-xl rounded-xl border border-border/50 shadow-lg p-2">
                
              </div>

              {/* Filtros avançados */}
<div className="bg-card rounded-2xl border-2 border-border/50 shadow-xl p-3">

  <button
    type="button"
    onClick={() => {
      haptic.light();
      setShowAdvancedFilters(!showAdvancedFilters);
    }}
    aria-expanded={showAdvancedFilters}
    className="w-full min-h-[44px] flex items-center justify-between text-sm font-semibold"
  >
    <span>
      Filtros avançados

      {(selectedNeighborhood || selectedPeriod !== 'all') && (
        <span className="text-primary ml-2">
          • Ativos
        </span>
      )}
    </span>

    <span>
      {showAdvancedFilters ? '−' : '+'}
    </span>
  </button>

  {showAdvancedFilters && (
    <div className="space-y-3 pt-2">

      <div className="grid grid-cols-2 gap-2">

        {/* Filtro por bairro */}
        <div className="space-y-1 min-w-0">

          <label
            htmlFor="neighborhood-filter"
            className="text-xs font-medium"
          >
            Bairro
          </label>

          <select
            id="neighborhood-filter"
            value={selectedNeighborhood}
            onChange={(e) => {
              haptic.light();
              setSelectedNeighborhood(e.target.value);
            }}
            className="w-full min-h-[44px] rounded-lg border border-border bg-background text-foreground px-2 text-sm"
          >
            <option value="">
              Todos os bairros
            </option>

            <option value="__unknown__">
              Não informado
            </option>

            {selectedNeighborhood &&
              selectedNeighborhood !== '__unknown__' &&
              !neighborhoods.has(selectedNeighborhood) && (
                <option value={selectedNeighborhood}>
                  Sem registros ativos
                </option>
              )}

            {neighborhoodOptions.map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}

          </select>

        </div>

        {/* Filtro por horário */}
        <div className="space-y-1 min-w-0">

          <label
            htmlFor="period-filter"
            className="text-xs font-medium"
          >
            Horário do registro
          </label>

          <select
            id="period-filter"
            value={selectedPeriod}
            onChange={(e) => {
              haptic.light();
              setSelectedPeriod(
                e.target.value as TimePeriod
              );
            }}
            className="w-full min-h-[44px] rounded-lg border border-border bg-background text-foreground px-2 text-sm"
          >
            {timePeriods.map((period) => (
              <option
                key={period.value}
                value={period.value}
              >
                {period.label}
              </option>
            ))}
          </select>

        </div>

      </div>

      <Button
        type="button"
        variant="outline"
        onClick={clearFilters}
        className="w-full rounded-xl"
      >
        Limpar filtros
      </Button>

    </div>
  )}

</div>

          {/* Stats Card */}
          <button
            onClick={() => setShowStats(!showStats)}
            className="w-full bg-card/98 backdrop-blur-xl border-2 border-border/50 shadow-xl rounded-2xl transition-all duration-200 active:scale-[0.98] overflow-hidden touch-manipulation"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-lg">
                    <TrendingUp className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Total de Ocorrências</p>
                    <p className="text-2xl font-bold text-foreground">{getStats().total}</p>
                  </div>
                </div>
                {showStats && (
                  <div className="flex gap-2 animate-fade-in">
                    {(Object.keys(occurrenceLabels) as OccurrenceType[]).map(type => (
                      <div key={type} className="text-center min-w-[44px]">
                        <div 
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold mb-1 shadow-md"
                          style={{ backgroundColor: occurrenceColors[type] }}
                        >
                          {getStats().byType[type] || 0}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-medium">{occurrenceLabels[type]}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Map Container */}
        <div
          ref={mapContainerRef}
          className="h-full w-full"
        />
      </div>

      <BottomNav />
    </div>
  );
};

export default Map;
