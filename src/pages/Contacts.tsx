import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useHaptic } from '@/hooks/use-haptic';
import { BottomNav } from '@/components/BottomNav';
import { EmergencyContact } from '@/types/database';
import { Phone, Plus, Trash2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const defaultContacts = [
  { name: 'Polícia', phone: '190' },
  { name: 'SAMU', phone: '192' },
  { name: 'Bombeiros', phone: '193' },
];

const Contacts = () => {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const haptic = useHaptic();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });

const fetchContacts = useCallback(async () => {
  if (!user) return;

  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (!error && data) {
    setContacts(data);
  }

  setLoading(false);
}, [user]);

  useEffect(() => {
    if (isGuest) {
      toast({
        title: 'Acesso negado',
        description: 'Visitantes não podem acessar contatos',
        variant: 'destructive',
      });
      navigate('/map');
      return;
    }

    fetchContacts();
  }, [isGuest, navigate, toast, fetchContacts]);

  const handleAdd = async () => {
    if (!user || !newContact.name || !newContact.phone) {
      haptic.error();
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos',
        variant: 'destructive',
      });
      return;
    }

    haptic.medium();
    const { error } = await supabase.from('emergency_contacts').insert({
      user_id: user.id,
      name: newContact.name.trim(),
      phone: newContact.phone.trim(),
    });

    if (error) {
      haptic.error();
      toast({
        title: 'Erro ao adicionar',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      haptic.success();
      toast({
        title: 'Contato adicionado!',
        description: 'Novo contato salvo com sucesso',
        variant: 'success',
      });
      setNewContact({ name: '', phone: '' });
      setDialogOpen(false);
      fetchContacts();
    }
  };

  const handleDelete = async (id: string) => {
    haptic.medium();
    const { error } = await supabase
      .from('emergency_contacts')
      .delete()
      .eq('id', id);

    if (error) {
      haptic.error();
      toast({
        title: 'Erro ao excluir',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      haptic.light();
      toast({
        title: 'Contato excluído',
        description: 'Contato removido com sucesso',
      });
      fetchContacts();
    }
  };

  // Função para limpar e formatar número de telefone
  const cleanPhoneNumber = (phone: string): string => {
    // Remove todos os caracteres que não são dígitos, +, *, # ou ,
    // Mantém caracteres especiais que podem ser úteis em números telefônicos
    return phone.replace(/[^\d+*#,]/g, '');
  };

  const handleCall = (phone: string, contactName?: string) => {
    // Limpa o número de telefone
    const cleanedPhone = cleanPhoneNumber(phone);
    
    if (!cleanedPhone || cleanedPhone.length === 0) {
      haptic.error();
      toast({
        title: 'Erro',
        description: 'Número de telefone inválido',
        variant: 'destructive',
      });
      return;
    }

    // Feedback háptico
    haptic.medium();

    // Mostra feedback ao usuário
    toast({
      title: 'Abrindo discador...',
      description: `Ligando para ${contactName || phone}`,
    });

    // Abre o discador do telefone usando o protocolo tel:
    // Cria um link temporário para evitar problemas de navegação
    try {
      const link = document.createElement('a');
      link.href = `tel:${cleanedPhone}`;
      link.style.display = 'none';
      document.body.appendChild(link);
      
      // Trigger do clique para abrir o discador
      link.click();
      
      // Remove o link após um pequeno delay
      setTimeout(() => {
        if (document.body.contains(link)) {
          document.body.removeChild(link);
        }
      }, 100);
    } catch (error) {
      // Fallback: usa window.location como alternativa
      console.error('Erro ao abrir discador via link:', error);
      window.location.href = `tel:${cleanedPhone}`;
    }
  };

  if (isGuest) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 w-full min-h-screen flex items-center justify-center bg-gradient-hero safe-area-inset">
        <div className="animate-pulse-soft">
          <div className="w-16 h-16 rounded-full bg-gradient-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen pb-24 bg-gradient-hero safe-area-inset overflow-y-auto">
      <div className="container mx-auto px-4 py-6 space-y-6 animate-fade-up max-w-2xl">
        {/* Header */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-primary rounded-2xl shadow-lg">
              <Phone className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Contatos de Emergência</h1>
              <p className="text-sm text-muted-foreground">Mantenha seus contatos importantes sempre à mão</p>
            </div>
          </div>
        </div>

        {/* Contatos de Emergência Padrão */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <h3 className="font-semibold text-sm text-foreground">Emergências</h3>
          </div>
          <div className="grid gap-3">
            {defaultContacts.map((contact, index) => (
              <div
                key={contact.phone}
                className="flex items-center justify-between p-4 rounded-2xl border-2 bg-card/95 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in active:scale-[0.98]"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="p-3 bg-destructive/15 rounded-xl">
                    <Phone className="h-6 w-6 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-base text-foreground">{contact.name}</p>
                    <p className="text-sm text-muted-foreground font-mono">{contact.phone}</p>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-destructive to-destructive/90 hover:from-destructive/90 hover:to-destructive text-white shadow-lg hover:shadow-xl transition-all duration-300 h-12 px-6 rounded-xl active:scale-95 min-w-[100px]"
                  onClick={() => handleCall(contact.phone, contact.name)}
                >
                  <Phone className="h-5 w-5 mr-2" />
                  Ligar
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Meus Contatos */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base text-foreground">Meus Contatos</h3>
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (open) haptic.light();
            }}>
              <DialogTrigger asChild>
                <Button 
                  size="lg" 
                  className="bg-gradient-secondary hover:shadow-lg transition-all duration-300 rounded-xl h-11 px-4 active:scale-95"
                  onClick={() => haptic.light()}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Adicionar
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl">Novo Contato</DialogTitle>
                  <DialogDescription>
                    Adicione um contato de emergência pessoal
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-5 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-semibold">Nome</Label>
                    <Input
                      id="name"
                      value={newContact.name}
                      onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                      placeholder="Nome do contato"
                      className="h-12 rounded-xl text-base border-2"
                      autoComplete="name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-semibold">Telefone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={newContact.phone}
                      onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                      placeholder="(86) 99999-9999"
                      className="h-12 rounded-xl text-base border-2"
                      autoComplete="tel"
                      inputMode="tel"
                    />
                  </div>
                  <Button 
                    onClick={handleAdd} 
                    className="w-full h-12 rounded-xl shadow-lg bg-gradient-primary hover:shadow-xl transition-all duration-300 text-base font-semibold active:scale-95"
                  >
                    Adicionar Contato
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {contacts.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="py-12">
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-muted/50 rounded-full">
                    <Phone className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">
                      Nenhum contato cadastrado
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Adicione contatos pessoais de emergência
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {contacts.map((contact, index) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-4 rounded-2xl border-2 bg-card/95 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in active:scale-[0.98]"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="p-3 bg-primary/15 rounded-xl flex-shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-base text-foreground truncate">{contact.name}</p>
                      <p className="text-sm text-muted-foreground font-mono">{contact.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      size="lg"
                      className="bg-gradient-primary hover:shadow-lg transition-all duration-300 h-12 w-12 rounded-xl p-0 active:scale-95"
                      onClick={() => handleCall(contact.phone, contact.name)}
                      aria-label={`Ligar para ${contact.name}`}
                    >
                      <Phone className="h-5 w-5" />
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-all duration-300 h-12 w-12 rounded-xl p-0 active:scale-95"
                      onClick={() => handleDelete(contact.id)}
                      aria-label={`Excluir ${contact.name}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Contacts;
