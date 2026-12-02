import { useRef } from 'react';

/**
 * Função utilitária para fornecer feedback háptico (vibração) em dispositivos móveis
 */
const trigger = (pattern: number | number[] = 10) => {
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch (error) {
      // Ignora erros de vibração
      console.debug('Haptic feedback não disponível');
    }
  }
};

/**
 * Hook que sempre retorna a mesma referência usando useRef
 * Isso garante que o React sempre veja o mesmo número de hooks
 */
export const useHaptic = () => {
  const hapticRef = useRef({
    trigger,
    light: () => trigger(10),
    medium: () => trigger(20),
    heavy: () => trigger(30),
    success: () => trigger([10, 50, 10]),
    error: () => trigger([20, 50, 20, 50, 20]),
  });

  return hapticRef.current;
};

