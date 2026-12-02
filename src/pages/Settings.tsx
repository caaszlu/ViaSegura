import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useHaptic } from '@/hooks/use-haptic';
import { BottomNav } from '@/components/BottomNav';
import { UserSettings } from '@/types/database';
import { Save, Type, Volume2, Bell } from 'lucide-react';

const Settings = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptic = useHaptic();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // Settings don't exist, create them
        const defaultSettings = {
          id: user.id,
          font_size: 'medium' as const,
          alert_volume: 50,
          notifications_enabled: true,
        };

        const { data: newSettings, error: createError } = await supabase
          .from('user_settings')
          .insert(defaultSettings)
          .select()
          .single();

        if (createError) {
          console.error('Erro ao criar configurações:', createError);
          // Se falhar ao criar, usar valores padrão
          setSettings({
            ...defaultSettings,
            updated_at: null,
          } as UserSettings);
        } else if (newSettings) {
          setSettings(newSettings as UserSettings);
        }
      } else if (error) {
        console.error('Erro ao buscar configurações:', error);
        // Usar valores padrão em caso de erro
        setSettings({
          id: user.id,
          font_size: 'medium',
          alert_volume: 50,
          notifications_enabled: true,
          updated_at: null,
        } as UserSettings);
      } else if (data) {
        // Garantir que os valores não sejam null
        setSettings({
          ...data,
          font_size: data.font_size || 'medium',
          alert_volume: data.alert_volume ?? 50,
          notifications_enabled: data.notifications_enabled ?? true,
        } as UserSettings);
      }
    } catch (error) {
      console.error('Erro inesperado ao buscar configurações:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isGuest) {
      toast({
        title: 'Acesso negado',
        description: 'Visitantes não podem acessar configurações',
        variant: 'destructive',
      });
      navigate('/map');
      return;
    }

    if (user) {
      fetchSettings();
    }
  }, [isGuest, navigate, toast, user, fetchSettings]);


  const handleSave = async () => {
    if (!user || !settings) {
      haptic.error();
      toast({
        title: 'Erro',
        description: 'Não foi possível salvar as configurações',
        variant: 'destructive',
      });
      return;
    }

    haptic.medium();
    setSaving(true);

    try {
      // Garantir valores válidos
      const settingsToSave = {
        id: user.id,
        font_size: (settings.font_size || 'medium') as 'small' | 'medium' | 'large',
        alert_volume: settings.alert_volume ?? 50,
        notifications_enabled: settings.notifications_enabled ?? true,
      };

      console.log('Salvando configurações:', settingsToSave);

      // Tentar atualizar primeiro
      const { data: updateData, error: updateError } = await supabase
        .from('user_settings')
        .update(settingsToSave)
        .eq('id', user.id)
        .select()
        .single();

      let data = updateData;
      let error = updateError;

      // Se não encontrou registro, criar
      if (error && error.code === 'PGRST116') {
        console.log('Registro não encontrado, criando novo...');
        const { data: insertData, error: insertError } = await supabase
          .from('user_settings')
          .insert(settingsToSave)
          .select()
          .single();
        
        data = insertData;
        error = insertError;
      }

      if (error) {
        console.error('Erro ao salvar configurações:', error);
        haptic.error();
        toast({
          title: 'Erro ao salvar',
          description: error.message || 'Não foi possível salvar as configurações. Tente novamente.',
          variant: 'destructive',
        });
      } else if (data) {
        haptic.success();
        // Atualizar o estado local com os dados retornados
        setSettings({
          ...data,
          font_size: data.font_size || 'medium',
          alert_volume: data.alert_volume ?? 50,
          notifications_enabled: data.notifications_enabled ?? true,
        } as UserSettings);

        toast({
          title: 'Configurações salvas!',
          description: 'Suas preferências foram atualizadas com sucesso',
          variant: 'success',
        });
      }
    } catch (error) {
      console.error('Erro inesperado ao salvar:', error);
      toast({
        title: 'Erro inesperado',
        description: 'Ocorreu um erro ao salvar as configurações. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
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
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-sm text-muted-foreground">
            Personalize sua experiência no app
          </p>
        </div>

        <Card className="shadow-xl border-0 rounded-2xl">
          <CardContent className="p-6 space-y-6">
            {settings ? (
              <>
                {/* Tamanho da Fonte */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Type className="h-5 w-5 text-primary" />
                    </div>
                    <Label className="text-base font-semibold">Tamanho da fonte</Label>
                  </div>
                  <Select
                    value={settings.font_size || 'medium'}
                    onValueChange={(value: 'small' | 'medium' | 'large') => {
                      haptic.light();
                      const newSettings = {
                        ...settings,
                        font_size: value as 'small' | 'medium' | 'large',
                      };
                      setSettings(newSettings);
                    }}
                  >
                    <SelectTrigger className="h-12 rounded-xl text-base border-2">
                      <SelectValue placeholder="Selecione o tamanho" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small" className="text-base">Pequena</SelectItem>
                      <SelectItem value="medium" className="text-base">Média</SelectItem>
                      <SelectItem value="large" className="text-base">Grande</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Volume do Alerta */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-xl">
                        <Volume2 className="h-5 w-5 text-primary" />
                      </div>
                      <Label className="text-base font-semibold">Volume do alerta</Label>
                    </div>
                    <span className="text-base font-bold text-primary px-3 py-1 bg-primary/10 rounded-lg min-w-[60px] text-center">
                      {settings.alert_volume ?? 50}%
                    </span>
                  </div>
                  <div className="px-2">
                    <Slider
                      value={[settings.alert_volume ?? 50]}
                      onValueChange={([value]) => {
                        haptic.light();
                        const newSettings = {
                          ...settings,
                          alert_volume: value,
                        };
                        setSettings(newSettings);
                      }}
                      max={100}
                      min={0}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground px-1 mt-2">
                      <span>0%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>

                {/* Notificações */}
                <div className="flex items-center justify-between p-4 rounded-xl border-2 border-border/50 bg-card/50">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <Label className="text-base font-semibold">Notificações de alerta</Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Receber avisos de ocorrências próximas
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.notifications_enabled ?? true}
                    onCheckedChange={(checked) => {
                      haptic.light();
                      const newSettings = {
                        ...settings,
                        notifications_enabled: checked,
                      };
                      setSettings(newSettings);
                    }}
                  />
                </div>

                {/* Botão Salvar */}
                <Button 
                  onClick={handleSave} 
                  disabled={saving} 
                  className="w-full h-14 rounded-xl shadow-xl bg-gradient-primary hover:shadow-2xl transition-all duration-300 text-base font-semibold active:scale-95"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {saving ? 'Salvando...' : 'Salvar configurações'}
                </Button>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="animate-pulse-soft">
                  <div className="w-16 h-16 rounded-full bg-gradient-primary mx-auto mb-4" />
                </div>
                <p className="text-muted-foreground">Carregando configurações...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <BottomNav />
    </div>
  );
};

export default Settings;
