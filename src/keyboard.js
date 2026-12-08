
import { useCallback, useEffect, useRef } from 'react';
import {
    Dimensions,
    Keyboard,
    Platform,
} from 'react-native';

export function useKeyboardFocus() {
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const keyboardHeight = useRef(0);

  const focarInput = useCallback((ref) => {
    inputRef.current = ref;

    if (keyboardHeight.current > 0) {
      setTimeout(() => ajustarInput(), 300);
    }
  }, []);

  const ajustarInput = useCallback(() => {
    const input = inputRef.current?.current;
    const scroll = scrollRef.current;

    if (!input || !scroll) return;

    input.measureInWindow((x, y, width, height) => {
      const alturaTela = Dimensions.get('screen').height;

      const limiteTeclado =
        alturaTela - keyboardHeight.current;

      const limiteSeguro = limiteTeclado - 35;

      const distancia = y + height - limiteSeguro;

      if (distancia > 0) {
        scroll.scrollTo({
          y: distancia,
          animated: true,
        });
      }
    });
  }, []);

  useEffect(() => {
    const mostrar = Keyboard.addListener(
      Platform.OS === 'ios'
        ? 'keyboardWillShow'
        : 'keyboardDidShow',
      (event) => {
        keyboardHeight.current =
          event.endCoordinates.height;

        setTimeout(ajustarInput, 300);
      }
    );

    const esconder = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        keyboardHeight.current = 0;
        inputRef.current = null;

        scrollRef.current?.scrollTo({
          y: 0,
          animated: true,
        });
      }
    );

    return () => {
      mostrar.remove();
      esconder.remove();
    };
  }, [ajustarInput]);

  return {
    scrollRef,
    focarInput,
  };
}
