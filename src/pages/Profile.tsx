import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useHaptic } from '@/hooks/use-haptic';
import { BottomNav } from '@/components/BottomNav';
import { Profile as ProfileType, VehicleType } from '@/types/database';
import { LogOut, User, Save } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const vehicleLabels: Record<VehicleType, string> = {
  car: 'Carro',
  motorcycle: 'Moto',
  bicycle: 'Bicicleta',
  pedestrian: 'Pedestre',
  other: 'Outro',
};

const Profile = () => {
  const { user, isGuest, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptic = useHaptic();
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

 const fetchProfile = useCallback(async () => {
  if (!user) return;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error && error.code === 'PGRST116') {
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name ||
          user.email?.split('@')[0] || 'Usuário',
        vehicle_type: 'car',
      })
      .select()
      .single();

    if (!createError && newProfile) {
      setProfile(newProfile);
    }
  } else if (!error && data) {
    setProfile(data);
  }

  setLoading(false);
}, [user]);

useEffect(() => {
  if (isGuest) {
    toast({
      title: 'Acesso negado',
      description: 'Visitantes não podem acessar o perfil',
      variant: 'destructive',
    });
    navigate('/map');
    return;
  }

  fetchProfile();
}, [isGuest, navigate, toast, fetchProfile]);

  const handleSave = async () => {
    if (!user || !profile) {
      haptic.error();
      return;
    }

    haptic.medium();
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name.trim(),
        vehicle_type: profile.vehicle_type,
      })
      .eq('id', user.id);

    setSaving(false);

    if (error) {
      haptic.error();
      toast({
        title: 'Erro ao salvar',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      haptic.success();
      toast({
        title: 'Perfil atualizado!',
        description: 'Suas informações foram salvas com sucesso',
        variant: 'success',
      });
    }
  };

  if (isGuest) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gradient-hero flex items-center justify-center safe-area-inset">
        <div className="animate-pulse-soft">
          <div className="w-16 h-16 rounded-full bg-gradient-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen pb-24 bg-gradient-hero safe-area-inset overflow-y-auto">
      <div className="container mx-auto px-4 py-6 space-y-6 animate-fade-up max-w-md">
        {/* Header */}
        <div className="space-y-2 pt-2">
          <h1 className="text-3xl font-bold text-foreground">Meu Perfil</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie suas informações pessoais
          </p>
        </div>

        <Card className="shadow-xl border-0 rounded-2xl">
          <CardContent className="p-6 space-y-6">
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-4 pb-4">
              <div className="relative">
                <Avatar className="h-24 w-24 ring-4 ring-primary/20 shadow-xl">
                  <AvatarFallback className="text-2xl bg-gradient-primary">
                    <User className="h-12 w-12 text-primary-foreground" />
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 h-10 w-10 bg-secondary rounded-full flex items-center justify-center shadow-lg border-4 border-background">
                  <User className="h-5 w-5 text-secondary-foreground" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            {profile ? (
              <div className="space-y-5">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-sm font-semibold">Nome completo</Label>
                  <Input
                    id="name"
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    className="h-12 rounded-xl text-base border-2"
                    placeholder="Seu nome completo"
                    autoComplete="name"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="vehicle" className="text-sm font-semibold">Tipo de veículo</Label>
                  <Select
                    value={profile.vehicle_type || 'car'}
                    onValueChange={(value: VehicleType) => {
                      haptic.light();
                      setProfile({ ...profile, vehicle_type: value });
                    }}
                  >
                    <SelectTrigger className="h-12 rounded-xl text-base border-2">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(vehicleLabels) as VehicleType[]).map((type) => (
                        <SelectItem key={type} value={type} className="text-base">
                          {vehicleLabels[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleSave} 
                  disabled={saving} 
                  className="w-full h-14 rounded-xl shadow-xl bg-gradient-primary hover:shadow-2xl transition-all duration-300 text-base font-semibold active:scale-95"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {saving ? 'Salvando...' : 'Salvar alterações'}
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="animate-pulse-soft">
                  <div className="w-16 h-16 rounded-full bg-gradient-primary mx-auto mb-4" />
                </div>
                <p className="text-muted-foreground">Carregando perfil...</p>
              </div>
            )}

            <div className="pt-4 border-t border-border/50">
              <Button
                variant="outline"
                className="w-full h-12 rounded-xl hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-all duration-300 active:scale-95 border-2"
                onClick={() => {
                  haptic.medium();
                  signOut();
                }}
              >
                <LogOut className="h-5 w-5 mr-2" />
                Sair da conta
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <BottomNav />
    </div>
  );
};

export default Profile;
