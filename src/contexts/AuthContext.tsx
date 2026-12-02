import { useEffect, useState, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { AuthContext } from './auth-context';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (event === 'SIGNED_IN') {
          setIsGuest(false);
        } else if (event === 'SIGNED_OUT') {
          setIsGuest(false);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Erro ao verificar sessão:', error);
      }
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    }).catch((error) => {
      console.error('Erro inesperado ao verificar sessão:', error);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      
      if (error) {
        console.error('Erro de autenticação:', error);
        return { error: error as Error };
      }
      
      if (data?.user) {
        toast({
          title: "Bem-vindo de volta!",
          description: `Olá, ${data.user.email || 'usuário'}! Login realizado com sucesso.`,
          variant: "success",
        });
        
        navigate('/map');
      }
      
      return { error: null };
    } catch (error) {
      console.error('Erro inesperado no login:', error);
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const redirectUrl = `${window.location.origin}/map`;
      
      // Validação básica
      if (!email || !email.includes('@')) {
        return { error: new Error('Email inválido') };
      }
      
      if (!password || password.length < 6) {
        return { error: new Error('A senha deve ter pelo menos 6 caracteres') };
      }
      
      const { error, data } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName.trim(),
          },
        },
      });
      
      if (error) {
        console.error('Erro no cadastro:', error);
        return { error: error as Error };
      }
      
      // Se o email precisa ser verificado, mostrar mensagem apropriada
      if (data?.user && !data.session) {
        // Email de confirmação foi enviado
        return { error: null };
      }
      
      return { error: null };
    } catch (error) {
      console.error('Erro inesperado no cadastro:', error);
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsGuest(false);
    navigate('/auth');
  };

  const continueAsGuest = () => {
    setIsGuest(true);
    navigate('/map');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isGuest,
        signIn,
        signUp,
        signOut,
        continueAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
