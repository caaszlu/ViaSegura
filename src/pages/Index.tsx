import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, AlertTriangle, Users, Shield, Zap, Lock, Clock, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useHaptic } from "@/hooks/use-haptic";

const Index = () => {
  const navigate = useNavigate();
  const haptic = useHaptic();

  // Handlers

  const features = [
    {
      icon: MapPin,
      title: "Mapa Interativo",
      description: "Visualize ocorrências em tempo real no mapa da sua região",
      color: "from-primary to-primary/80"
    },
    {
      icon: AlertTriangle,
      title: "Reporte Ocorrências",
      description: "Registre e compartilhe ocorrências de forma rápida e segura",
      color: "from-destructive to-destructive/80"
    },
    {
      icon: Users,
      title: "Contatos de Emergência",
      description: "Tenha acesso rápido aos contatos importantes",
      color: "from-secondary to-secondary/80"
    },
    {
      icon: Shield,
      title: "Segurança em Primeiro Lugar",
      description: "Seus dados protegidos com tecnologia de ponta",
      color: "from-accent to-accent/80"
    }
  ];

  const handleGetStarted = () => {
    haptic.medium();
    navigate("/auth");
  };

  return (
    <div 
      className="w-full min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5 relative overflow-x-hidden overflow-y-auto safe-area-inset"
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: 'hsl(220, 15%, 97%)',
        position: 'relative',
      }}
    >
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "1s" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "2s" }} />
      
      {/* Hero Section */}
      <div 
        className="container mx-auto px-4 pt-8 pb-6 md:pt-16 md:pb-12 relative z-10"
        style={{ 
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '1rem',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div 
          className="text-center space-y-6 md:space-y-8 animate-fade-up"
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}
        >
          {/* Badge */}
          <div 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-card/90 backdrop-blur-xl border-2 border-primary/20 rounded-full shadow-xl animate-scale-in"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.25rem',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              border: '2px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '9999px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div 
              className="w-2 h-2 bg-primary rounded-full animate-pulse"
              style={{
                width: '8px',
                height: '8px',
                backgroundColor: 'hsl(221, 83%, 53%)',
                borderRadius: '50%'
              }}
            />
            <Zap className="w-4 h-4 text-primary" style={{ width: '16px', height: '16px', color: 'hsl(221, 83%, 53%)' }} />
            <span 
              className="text-sm font-semibold text-foreground"
              style={{
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'hsl(220, 15%, 12%)'
              }}
            >
              Proteção em Tempo Real
            </span>
          </div>

          <div className="space-y-4 md:space-y-6" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="space-y-3" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h1 
                className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground leading-tight px-4"
                style={{
                  fontSize: '2.25rem',
                  fontWeight: 700,
                  color: 'hsl(220, 15%, 12%)',
                  lineHeight: 1.2,
                  padding: '0 1rem',
                  margin: 0
                }}
              >
                ViaSegura
              </h1>
              <div 
                className="flex items-center justify-center gap-2 text-muted-foreground mb-2"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  color: 'hsl(220, 10%, 40%)',
                  marginBottom: '0.5rem'
                }}
              >
                <MapPin className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                <span className="text-sm font-medium" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Picos - PI</span>
              </div>
              <p 
                className="text-lg md:text-xl lg:text-2xl font-bold bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent px-4"
                style={{
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  background: 'linear-gradient(to right, hsl(221, 83%, 53%), hsl(142, 76%, 36%))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  padding: '0 1rem',
                  margin: 0
                }}
              >
                Sua Segurança em Tempo Real
              </p>
            </div>
            <p 
              className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto px-4 leading-relaxed"
              style={{
                fontSize: '1rem',
                color: 'hsl(220, 10%, 40%)',
                maxWidth: '36rem',
                margin: '0 auto',
                padding: '0 1rem',
                lineHeight: 1.75
              }}
            >
              Conecte-se com sua comunidade, reporte ocorrências e mantenha-se informado sobre sua região
            </p>
          </div>

          {/* Stats - Agora com 2 itens */}
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto px-4 py-4">
            <Card className="p-4 bg-card/80 backdrop-blur-md border-2 border-primary/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-md">
                  <Clock className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <div className="text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-primary/70 bg-clip-text text-transparent">24/7</div>
                  <div className="text-xs text-muted-foreground font-medium">Monitoramento</div>
                </div>
              </div>
            </Card>
            <Card className="p-4 bg-card/80 backdrop-blur-md border-2 border-secondary/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-secondary/80 flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-6 h-6 text-secondary-foreground" />
                </div>
                <div className="text-left">
                  <div className="text-2xl md:text-3xl font-bold bg-gradient-to-br from-secondary to-secondary/70 bg-clip-text text-transparent">100%</div>
                  <div className="text-xs text-muted-foreground font-medium">Seguro</div>
                </div>
              </div>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center px-4 pt-2">
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="w-full sm:w-auto h-14 px-8 bg-gradient-to-r from-primary via-primary to-secondary text-primary-foreground hover:opacity-90 shadow-xl hover:shadow-2xl transition-all duration-300 active:scale-95 border-0 text-base font-semibold rounded-xl"
            >
              <Shield className="w-5 h-5 mr-2" />
              Começar Agora
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                haptic.light();
                navigate("/auth");
              }}
              className="w-full sm:w-auto h-14 px-8 bg-card/80 backdrop-blur-md border-2 border-border/50 hover:bg-card hover:border-primary/50 transition-all duration-300 active:scale-95 rounded-xl text-base font-semibold"
            >
              <Lock className="w-5 h-5 mr-2" />
              Fazer Login
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mt-10 md:mt-16 px-4 max-w-4xl mx-auto">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="group p-6 bg-card/90 backdrop-blur-xl border-2 border-border/50 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 active:scale-[0.98] animate-fade-up relative overflow-hidden touch-manipulation"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => haptic.light()}
            >
              {/* Gradient overlay on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
              
              <div className="space-y-4 relative z-10">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-10 md:mt-16 text-center space-y-6 animate-fade-up px-4">
          <Card className="max-w-2xl mx-auto p-6 md:p-10 bg-gradient-to-br from-card/95 to-card/80 backdrop-blur-xl border-2 border-primary/20 shadow-2xl relative overflow-hidden">
            {/* Decorative gradient */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-accent" />
            
            <div className="space-y-5 relative z-10">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-2xl mb-2 animate-scale-in">
                <Shield className="w-8 h-8 md:w-10 md:h-10 text-primary-foreground" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Pronto para começar?
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed max-w-lg mx-auto">
                Junte-se à comunidade e contribua para um ambiente mais seguro para todos em Picos
              </p>
              <Button
                size="lg"
                onClick={handleGetStarted}
                className="w-full sm:w-auto h-14 px-8 bg-gradient-to-r from-primary via-primary to-secondary text-primary-foreground hover:opacity-90 shadow-xl hover:shadow-2xl transition-all duration-300 active:scale-95 mt-2 border-0 text-base font-semibold rounded-xl"
              >
                <Zap className="w-5 h-5 mr-2" />
                Criar Conta Gratuita
              </Button>
              
              {/* Trust indicators */}
              <div className="flex flex-wrap justify-center gap-4 md:gap-6 pt-4 text-sm">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-medium text-foreground">100% Seguro</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/10 rounded-full">
                  <Lock className="w-4 h-4 text-secondary" />
                  <span className="font-medium text-foreground">Dados Protegidos</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full">
                  <Zap className="w-4 h-4 text-accent" />
                  <span className="font-medium text-foreground">Gratuito</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t-2 border-border/50 backdrop-blur-xl bg-card/40 mt-10 md:mt-16 relative z-10 safe-area-top">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">ViaSegura</span>
            </div>
            <p className="text-muted-foreground text-xs">
              © 2025 ViaSegura - Picos, PI. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>Sua segurança é nossa prioridade</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
