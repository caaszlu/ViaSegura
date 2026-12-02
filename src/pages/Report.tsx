import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useHaptic } from '@/hooks/use-haptic';
import { BottomNav } from '@/components/BottomNav';
import { OccurrenceType } from '@/types/database';
import { AlertTriangle, Construction, Car, Info, MapPin, Loader2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const occurrenceTypes: {
  type: OccurrenceType;
  label: string;
  icon: LucideIcon;
  hours: number;
}[] = [
  { type: 'accident', label: 'Acidente', icon: AlertTriangle, hours: 2 },
  { type: 'infrastructure', label: 'Infraestrutura', icon: Construction, hours: 48 },
  { type: 'traffic', label: 'Engarrafamento', icon: Car, hours: 1 },
  { type: 'other', label: 'Outros', icon: Info, hours: 24 },
];

const Report = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptic = useHaptic();
  const [selectedType, setSelectedType] = useState<OccurrenceType | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gettingLocation, setGettingLocation] = useState(true);
  const [locationRequested, setLocationRequested] = useState(false);

  useEffect(() => {
    if (isGuest) {
      toast({
        title: 'Acesso negado',
        description: 'Visitantes não podem registrar ocorrências',
        variant: 'destructive',
      });
      navigate('/map');
      return;
    }

    // Evitar múltiplas chamadas de geolocation
    if (locationRequested || location) return;

    // Get user location
    if (navigator.geolocation) {
      setLocationRequested(true);
      setGettingLocation(true);
      
      const geoOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setGettingLocation(false);
          haptic.light();
        },
        (error) => {
          setGettingLocation(false);
          haptic.error();
          toast({
            title: 'Erro ao obter localização',
            description: 'Por favor, permita o acesso à sua localização nas configurações do navegador',
            variant: 'destructive',
          });
        },
        geoOptions
      );
    } else {
      setGettingLocation(false);
      setLocationRequested(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest]);

  const handleSubmit = async () => {
    if (!selectedType || !location || !user) {
      haptic.error();
      toast({
        title: 'Erro',
        description: !selectedType 
          ? 'Selecione um tipo de ocorrência' 
          : 'Aguardando localização...',
        variant: 'destructive',
      });
      return;
    }

    haptic.medium();
    setLoading(true);

    const typeConfig = occurrenceTypes.find(t => t.type === selectedType)!;
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + typeConfig.hours);

    const { error } = await supabase.from('occurrences').insert({
      user_id: user.id,
      type: selectedType,
      description: description.trim() || null,
      latitude: location.lat,
      longitude: location.lng,
      expires_at: expiresAt.toISOString(),
    });

    setLoading(false);

    if (error) {
      haptic.error();
      toast({
        title: 'Erro ao registrar',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      haptic.success();
      toast({
        title: 'Ocorrência registrada!',
        description: 'Sua ocorrência foi adicionada ao mapa',
        variant: 'success',
      });
      // Pequeno delay para o usuário ver o feedback
      setTimeout(() => {
        navigate('/map');
      }, 500);
    }
  };

  if (isGuest) return null;

  return (
    <div className="w-full min-h-screen pb-24 bg-gradient-hero safe-area-inset overflow-y-auto">
      <div className="container mx-auto px-4 py-6 space-y-6 animate-fade-up max-w-md">
        {/* Header */}
        <div className="space-y-2 pt-2">
          <h1 className="text-3xl font-bold text-foreground">Registrar Ocorrência</h1>
          <p className="text-sm text-muted-foreground">
            Selecione o tipo e descreva o que está acontecendo
          </p>
        </div>

        {/* Tipo de Ocorrência */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-foreground">Tipo de Ocorrência</label>
          <div className="grid grid-cols-2 gap-3">
            {occurrenceTypes.map(({ type, label, icon: Icon, hours }) => (
              <button
                key={type}
                onClick={() => {
                  haptic.light();
                  setSelectedType(type);
                }}
                className={cn(
                  'relative p-4 rounded-2xl border-2 transition-all duration-200 active:scale-95 min-h-[120px] flex flex-col items-center justify-center gap-3',
                  selectedType === type
                    ? 'bg-gradient-primary border-primary shadow-xl scale-105'
                    : 'bg-card border-border/50 hover:border-primary/50 hover:shadow-lg'
                )}
              >
                <div className={cn(
                  "p-3 rounded-xl transition-all",
                  selectedType === type ? 'bg-white/20' : 'bg-primary/10'
                )}>
                  <Icon className={cn(
                    "h-7 w-7 transition-colors",
                    selectedType === type ? 'text-white' : 'text-primary'
                  )} />
                </div>
                <div className="text-center">
                  <div className={cn(
                    "font-semibold text-sm mb-1",
                    selectedType === type ? 'text-white' : 'text-foreground'
                  )}>
                    {label}
                  </div>
                  <div className={cn(
                    "text-xs",
                    selectedType === type ? 'text-white/80' : 'text-muted-foreground'
                  )}>
                    {hours}h no mapa
                  </div>
                </div>
                {selectedType === type && (
                  <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full animate-pulse" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Descrição */}
        {selectedType && (
          <div className="space-y-3 animate-fade-in">
            <label className="text-sm font-semibold text-foreground">
              Descrição (opcional)
            </label>
            <Textarea
              placeholder="Descreva o que está acontecendo no local..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="min-h-[100px] text-base rounded-xl border-2 resize-none"
            />
          </div>
        )}

        {/* Status da Localização */}
        <Card className={cn(
          "border-2 transition-all duration-200",
          location ? "border-green-500/50 bg-green-500/5" : "border-yellow-500/50 bg-yellow-500/5"
        )}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              {gettingLocation ? (
                <>
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                  <div>
                    <p className="text-sm font-medium">Obtendo localização...</p>
                    <p className="text-xs text-muted-foreground">Aguarde um momento</p>
                  </div>
                </>
              ) : location ? (
                <>
                  <MapPin className="h-5 w-5 text-green-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">Localização obtida</p>
                    <p className="text-xs text-muted-foreground">
                      {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <MapPin className="h-5 w-5 text-yellow-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Localização não disponível</p>
                    <p className="text-xs text-muted-foreground">Ative a localização nas configurações</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Botão de Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!selectedType || !location || loading || gettingLocation}
          className={cn(
            "w-full h-14 rounded-xl shadow-xl text-lg font-semibold transition-all duration-300",
            "bg-gradient-primary hover:shadow-2xl active:scale-95",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          )}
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
