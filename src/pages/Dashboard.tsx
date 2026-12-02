
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import type { OccurrenceType } from '@/types/database';
import {
  AlertTriangle,
  Construction,
  Car,
  Info,
  MapPin,
  BarChart3,
  RefreshCw,
  Loader2,
} from 'lucide-react';

const categories = [
  {
    type: 'accident',
    label: 'Acidentes',
    icon: AlertTriangle,
    color: '#ef4444',
  },
  {
    type: 'infrastructure',
    label: 'Infraestrutura',
    icon: Construction,
    color: '#f97316',
  },
  {
    type: 'traffic',
    label: 'Engarrafamentos',
    icon: Car,
    color: '#eab308',
  },
  {
    type: 'other',
    label: 'Outros',
    icon: Info,
    color: '#64748b',
  },
] as const;

interface DashboardOccurrence {
  id: string;
  type: OccurrenceType;
  latitude: number;
  longitude: number;
  created_at: string;
  expires_at: string;
}

interface RiskArea {
  latitude: number;
  longitude: number;
  total: number;
  accidents: number;
}

const fetchDashboardData = async () => {
  const occurrences: DashboardOccurrence[] = [];
  const pageSize = 500;
  const now = new Date().toISOString();

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from('occurrences')
      .select(
        'id, type, latitude, longitude, created_at, expires_at'
      )
      .gt('expires_at', now)
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    occurrences.push(...(data ?? []));

    if (!data || data.length < pageSize) break;

    offset += pageSize;
  }

  return occurrences;
};

const Dashboard = () => {
  const {
    data: occurrences = [],
    isPending,
    isError,
    isFetching,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ['dashboard-occurrences'],
    queryFn: fetchDashboardData,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
    staleTime: 10000,
    retry: 1,
  });

  const statistics = useMemo(() => {
    const counts = categories.map((category) => ({
      ...category,
      total: occurrences.filter(
        (occurrence) => occurrence.type === category.type
      ).length,
    }));

    const areas = new Map<string, RiskArea>();

    occurrences.forEach((occurrence) => {
      const latitude =
        Math.floor(occurrence.latitude * 1000) / 1000 + 0.0005;

      const longitude =
        Math.floor(occurrence.longitude * 1000) / 1000 + 0.0005;

      const key =
        `${latitude.toFixed(4)},${longitude.toFixed(4)}`;

      const area = areas.get(key) ?? {
        latitude,
        longitude,
        total: 0,
        accidents: 0,
      };

      area.total += 1;

      if (occurrence.type === 'accident') {
        area.accidents += 1;
      }

      areas.set(key, area);
    });

    const riskAreas = Array.from(areas.values())
      .sort(
        (a, b) =>
          b.total - a.total || b.accidents - a.accidents
      )
      .slice(0, 5);

    return {
      total: occurrences.length,
      counts,
      riskAreas,
    };
  }, [occurrences]);

  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="max-w-screen-lg mx-auto p-4 space-y-5">

        {/* Cabeçalho */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />

              <h1 className="text-2xl font-bold">
                Estatísticas
              </h1>
            </div>

            <p className="text-sm text-muted-foreground mt-1">
              ViaSegura — Picos, PI
            </p>
          </div>

          <Button
            variant="outline"
            size="icon"
            disabled={isFetching}
            onClick={() => void refetch()}
            aria-label="Atualizar estatísticas"
            title="Atualizar estatísticas"
          >
            <RefreshCw
              className={`h-5 w-5 ${
                isFetching ? 'animate-spin' : ''
              }`}
            />
          </Button>
        </header>

        {/* Carregamento */}
        {isPending ? (
          <div
            className="flex flex-col items-center py-20 gap-3"
            role="status"
          >
            <Loader2 className="h-8 w-8 animate-spin text-primary" />

            <p className="text-muted-foreground">
              Carregando estatísticas...
            </p>
          </div>
        ) : isError ? (
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />

              <p role="alert">
                Não foi possível atualizar as estatísticas.
              </p>

              <Button onClick={() => void refetch()}>
                Tentar novamente
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Total de ocorrências */}
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm opacity-90">
                      Ocorrências ativas
                    </p>

                    <p className="text-5xl font-bold mt-2">
                      {statistics.total}
                    </p>

                    <p className="text-xs opacity-80 mt-2">
                      Registros colaborativos vigentes
                    </p>
                  </div>

                  <MapPin className="h-12 w-12 opacity-70" />
                </div>
              </CardContent>
            </Card>

            {/* Indicadores por categoria */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {statistics.counts.map((category) => {
                const Icon = category.icon;

                return (
                  <Card key={category.type}>
                    <CardContent className="p-4 space-y-2">
                      <Icon
                        className="h-6 w-6"
                        style={{ color: category.color }}
                      />

                      <p className="text-3xl font-bold">
                        {category.total}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {category.label}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Gráfico de distribuição */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Distribuição das ocorrências
                </CardTitle>

                <CardDescription>
                  Proporção de registros por categoria
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                {statistics.counts.map((category) => {
                  const percentage = statistics.total
                    ? (category.total / statistics.total) * 100
                    : 0;

                  return (
                    <div key={category.type} className="space-y-2">
                      <div className="flex justify-between gap-2 text-sm">
                        <span>{category.label}</span>

                        <span className="font-semibold">
                          {category.total} ({percentage.toFixed(1)}%)
                        </span>
                      </div>

                      <div
                        className="h-3 bg-muted rounded-full overflow-hidden"
                        role="progressbar"
                        aria-label={category.label}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(percentage)}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Áreas de concentração */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Áreas com mais ocorrências
                </CardTitle>

                <CardDescription>
                  Concentração de registros ativos em áreas
                  geográficas de aproximadamente 110 metros
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {statistics.riskAreas.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Nenhuma ocorrência ativa no momento.
                  </p>
                ) : (
                  statistics.riskAreas.map((area, index) => (
                    <div
                      key={`${area.latitude},${area.longitude}`}
                      className="flex items-center gap-3 p-3 rounded-xl border"
                    >
                      <div className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {index + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold">
                          Área {index + 1}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {area.latitude.toFixed(4)}, {' '}
                          {area.longitude.toFixed(4)}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {area.accidents} acidente(s)
                        </p>

                        <a
                          href={`https://www.openstreetmap.org/?mlat=${area.latitude}&mlon=${area.longitude}#map=18/${area.latitude}/${area.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary underline"
                        >
                          Visualizar localização
                        </a>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xl font-bold">
                          {area.total}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          registros
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Informações sobre os dados */}
            <footer className="text-center text-xs text-muted-foreground space-y-2 pb-4">
              <p>
                Atualização automática a cada 15 segundos
                enquanto o painel estiver em uso.
              </p>

              {dataUpdatedAt > 0 && (
                <p>
                  Última atualização:{' '}
                  {new Date(dataUpdatedAt).toLocaleTimeString('pt-BR')}
                </p>
              )}

              <p>
                Fonte: registros colaborativos do ViaSegura.
                Os dados não representam estatísticas oficiais
                de trânsito.
              </p>
            </footer>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default Dashboard;
