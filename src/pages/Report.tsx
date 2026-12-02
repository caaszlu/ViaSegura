import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useHaptic } from '@/hooks/use-haptic';
import { BottomNav } from '@/components/BottomNav';
import { OccurrenceType } from '@/types/database';
import {
  AlertTriangle,
  Construction,
  Car,
  Info,
  MapPin,
  Loader2,
  Navigation,
  Search
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Position = {
  lat: number;
  lng: number;
};

interface SearchResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    suburb?: string;
    neighbourhood?: string;
    quarter?: string;
  };
}

const occurrenceTypes: {
  type: OccurrenceType;
  label: string;
  icon: LucideIcon;
  hours: number;
}[] = [
  {
    type: 'accident',
    label: 'Acidente',
    icon: AlertTriangle,
    hours: 2
  },
  {
    type: 'infrastructure',
    label: 'Infraestrutura',
    icon: Construction,
    hours: 48
  },
  {
    type: 'traffic',
    label: 'Engarrafamento',
    icon: Car,
    hours: 1
  },
  {
    type: 'other',
    label: 'Outros',
    icon: Info,
    hours: 24
  },
];

const Report = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptic = useHaptic();

  const [selectedType, setSelectedType] =
    useState<OccurrenceType | null>(null);

  const [description, setDescription] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [loading, setLoading] = useState(false);

  const [location, setLocation] =
    useState<Position | null>(null);

  const [gettingLocation, setGettingLocation] =
    useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const requestRef = useRef(0);
  const lastSearchRef = useRef(0);

  useEffect(() => {
    if (isGuest) {
      navigate('/map');
    }
  }, [isGuest, navigate]);

  useEffect(() => {
    if (!mapContainerRef.current || isGuest) return;

    const map = L.map(mapContainerRef.current)
      .setView([-7.0771, -41.4669], 14);

    mapRef.current = map;

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }
    ).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      requestRef.current += 1;

      setGettingLocation(false);
      setIsSearching(false);
      setNeighborhood('');

      setLocation({
        lat: event.latlng.lat,
        lng: event.latlng.lng
      });
    });

    return () => {
      requestRef.current += 1;
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isGuest]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !location) return;

    if (markerRef.current) {
      markerRef.current.remove();
    }

    markerRef.current = L.circleMarker(
      [location.lat, location.lng],
      {
        radius: 10,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1
      }
    ).addTo(map);

    map.setView(
      [location.lat, location.lng],
      Math.max(map.getZoom(), 16)
    );
  }, [location]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation || !window.isSecureContext) {
      toast({
        title: 'GPS indisponível',
        description: 'Selecione um ponto diretamente no mapa.',
        variant: 'destructive'
      });

      return;
    }

    const requestId = ++requestRef.current;

    setGettingLocation(true);
    setIsSearching(false);
    haptic.light();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== requestRef.current) return;

        setNeighborhood('');

        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });

        setGettingLocation(false);
        haptic.success();

        toast({
          title: 'Localização obtida',
          description: 'Confira o ponto marcado no mapa.'
        });
      },
      () => {
        if (requestId !== requestRef.current) return;

        setGettingLocation(false);
        haptic.error();

        toast({
          title: 'Não foi possível obter sua localização',
          description: 'Busque um endereço ou selecione um ponto no mapa.',
          variant: 'destructive'
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const handleSearch = async () => {
    if (!searchQuery.trim() || isSearching) return;

    if (Date.now() - lastSearchRef.current < 1000) return;

    lastSearchRef.current = Date.now();

    const requestId = ++requestRef.current;

    setGettingLocation(false);
    setIsSearching(true);
    haptic.light();

    try {
      const searchTerm =
        `${searchQuery.trim()}, Picos, Piauí, Brasil`;

      const url =
        'https://nominatim.openstreetmap.org/search' +
        `?format=json&q=${encodeURIComponent(searchTerm)}` +
        '&countrycodes=br&limit=5&addressdetails=1';

      const response = await fetch(url, {
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar endereço');
      }

      const data: SearchResult[] = await response.json();

      if (requestId !== requestRef.current) return;

      const result = data.find(item =>
        item.display_name.toLowerCase().includes('picos')
      );

      if (!result) {
        toast({
          title: 'Endereço não encontrado',
          description: 'Tente outro endereço em Picos.',
          variant: 'destructive'
        });

        return;
      }

      const lat = Number(result.lat);
      const lng = Number(result.lon);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new Error('Coordenadas inválidas');
      }

      setLocation({ lat, lng });

      setNeighborhood(
        (
          result.address?.suburb ||
          result.address?.neighbourhood ||
          result.address?.quarter ||
          ''
        ).slice(0, 100)
      );

      haptic.success();

      toast({
        title: 'Local encontrado!',
        description: 'Confira o ponto e o bairro antes de registrar.'
      });
    } catch {
      if (requestId !== requestRef.current) return;

      haptic.error();

      toast({
        title: 'Erro na busca',
        description: 'Tente novamente ou selecione o ponto no mapa.',
        variant: 'destructive'
      });
    } finally {
      if (requestId === requestRef.current) {
        setIsSearching(false);
      }
    }
  };

  const handleSubmit = async () => {
    if (
      !selectedType ||
      !location ||
      !user ||
      loading ||
      gettingLocation ||
      isSearching
    ) {
      return;
    }

    haptic.medium();
    setLoading(true);

    const typeConfig = occurrenceTypes.find(
      item => item.type === selectedType
    )!;

    const expiresAt = new Date(
      Date.now() + typeConfig.hours * 60 * 60 * 1000
    );

    try {
      const { error } = await supabase
        .from('occurrences')
        .insert({
          user_id: user.id,
          type: selectedType,
          description: description.trim() || null,
          neighborhood:
            neighborhood.trim().replace(/\s+/g, ' ') || null,
          latitude: location.lat,
          longitude: location.lng,
          expires_at: expiresAt.toISOString()
        });

      if (error) {
        throw error;
      }

      haptic.success();

      toast({
        title: 'Ocorrência registrada!',
        description: 'Sua ocorrência foi adicionada ao mapa.',
        variant: 'success'
      });

      navigate('/map');
    } catch {
      haptic.error();

      toast({
        title: 'Erro ao registrar',
        description: 'Não foi possível salvar a ocorrência. Tente novamente.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  if (isGuest) return null;

  return (
    <div className="w-full min-h-screen pb-24 bg-gradient-hero safe-area-inset overflow-y-auto">

      <div className="container mx-auto px-4 py-6 space-y-6 animate-fade-up max-w-md">

        {/* Cabeçalho */}
        <div className="space-y-2 pt-2">
          <h1 className="text-3xl font-bold text-foreground">
            Registrar Ocorrência
          </h1>

          <p className="text-sm text-muted-foreground">
            Informe o tipo e a localização da ocorrência.
          </p>
        </div>

        {/* Tipo de ocorrência */}
        <div className="space-y-3">

          <label className="text-sm font-semibold">
            Tipo de Ocorrência
          </label>

          <div className="grid grid-cols-2 gap-3">

            {occurrenceTypes.map(
              ({ type, label, icon: Icon, hours }) => (
                <button
                  key={type}
                  type="button"
                  disabled={loading}
                  aria-pressed={selectedType === type}
                  onClick={() => {
                    haptic.light();
                    setSelectedType(type);
                  }}
                  className={cn(
                    'relative p-4 rounded-2xl border-2 transition-all duration-200 min-h-[120px] flex flex-col items-center justify-center gap-3',
                    selectedType === type
                      ? 'bg-gradient-primary border-primary shadow-xl scale-105'
                      : 'bg-card border-border/50 hover:border-primary/50'
                  )}
                >

                  <div
                    className={cn(
                      'p-3 rounded-xl',
                      selectedType === type
                        ? 'bg-white/20'
                        : 'bg-primary/10'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-7 w-7',
                        selectedType === type
                          ? 'text-white'
                          : 'text-primary'
                      )}
                    />
                  </div>

                  <div className="text-center">

                    <div
                      className={cn(
                        'font-semibold text-sm mb-1',
                        selectedType === type
                          ? 'text-white'
                          : 'text-foreground'
                      )}
                    >
                      {label}
                    </div>

                    <div
                      className={cn(
                        'text-xs',
                        selectedType === type
                          ? 'text-white/80'
                          : 'text-muted-foreground'
                      )}
                    >
                      {hours}h no mapa
                    </div>

                  </div>
                </button>
              )
            )}

          </div>
        </div>

        {/* Descrição */}
        {selectedType && (
          <div className="space-y-3">

            <label
              htmlFor="description"
              className="text-sm font-semibold"
            >
              Descrição (opcional)
            </label>

            <Textarea
              id="description"
              placeholder="Descreva o que está acontecendo..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={loading}
              rows={4}
              className="min-h-[100px] rounded-xl border-2 resize-none"
            />

          </div>
        )}

        {/* Localização */}
        <div className="space-y-3">

          <h2 className="text-sm font-semibold">
            Localização da ocorrência
          </h2>

          <Button
            type="button"
            variant="outline"
            onClick={getCurrentLocation}
            disabled={gettingLocation || loading}
            className="w-full h-12 rounded-xl"
          >
            {gettingLocation ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <Navigation className="h-5 w-5 mr-2" />
            )}

            {gettingLocation
              ? 'Obtendo localização...'
              : 'Usar minha localização'}
          </Button>

          {/* Busca de endereço */}
          <div className="flex gap-2">

            <Input
              aria-label="Buscar endereço da ocorrência"
              placeholder="Buscar endereço em Picos..."
              value={searchQuery}
              disabled={isSearching || loading}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSearch();
                }
              }}
              className="flex-1 min-w-0 h-12 rounded-xl"
            />

            <Button
              type="button"
              size="icon"
              onClick={handleSearch}
              disabled={
                isSearching ||
                loading ||
                !searchQuery.trim()
              }
              aria-label="Buscar endereço"
              className="h-12 w-12 rounded-xl shrink-0"
            >
              {isSearching ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </Button>

          </div>

          <p className="text-xs text-muted-foreground">
            Toque diretamente no mapa para selecionar
            ou ajustar o local da ocorrência.
          </p>

          {/* Mapa de seleção */}
          <div
            className={cn(
              'relative rounded-xl border-2 overflow-hidden',
              loading && 'pointer-events-none opacity-70'
            )}
          >
            <div
              ref={mapContainerRef}
              className="w-full h-[280px] z-0"
            />
          </div>

          {/* Status */}
          <Card
            className={cn(
              'border-2',
              location
                ? 'border-green-500/50 bg-green-500/5'
                : 'border-yellow-500/50 bg-yellow-500/5'
            )}
          >
            <CardContent className="p-4">

              <div className="flex items-center gap-3">

                <MapPin
                  className={cn(
                    'h-5 w-5',
                    location
                      ? 'text-green-500'
                      : 'text-yellow-500'
                  )}
                />

                <div>
                  <p className="text-sm font-medium">
                    {location
                      ? 'Localização selecionada'
                      : 'Selecione uma localização'}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {location
                      ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
                      : 'Utilize o GPS, a busca ou o mapa.'}
                  </p>
                </div>

              </div>

            </CardContent>
          </Card>

        </div>

        {/* Bairro */}
        <div className="space-y-3">

          <label
            htmlFor="neighborhood"
            className="text-sm font-semibold"
          >
            Bairro (opcional)
          </label>

          <Input
            id="neighborhood"
            placeholder="Informe o bairro da ocorrência"
            value={neighborhood}
            onChange={e => setNeighborhood(e.target.value)}
            maxLength={100}
            disabled={loading}
            className="h-12 rounded-xl border-2"
          />

          <p className="text-xs text-muted-foreground">
            Confira se o bairro corresponde ao ponto
            selecionado no mapa.
          </p>

        </div>

        {/* Registrar */}
        <Button
          onClick={handleSubmit}
          disabled={
            !selectedType ||
            !location ||
            loading ||
            gettingLocation ||
            isSearching
          }
          className="w-full h-14 rounded-xl shadow-xl text-lg font-semibold bg-gradient-primary"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Registrando...
            </>
          ) : (
            'Registrar Ocorrência'
          )}
        </Button>

      </div>

      <BottomNav />

    </div>
  );
};

export default Report;