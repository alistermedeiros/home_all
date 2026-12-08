
import { useRef, useState } from 'react';

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useColorScheme,
} from 'react-native';

import { useAuth } from './AuthContext';
import { CORES } from './cores';

export default function Login({ navigation }) {
  const { login } = useAuth();
  const isDark = useColorScheme() === 'dark';

  const emailRef = useRef(null);
  const senhaRef = useRef(null);

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function entrar() {
    if (!email.trim() || !senha) {
      Alert.alert(
        'Atenção',
        'Informe seu e-mail e sua senha.'
      );
      return;
    }

    try {
      setLoading(true);

      await login(email.trim(), senha);

      console.log('Login realizado com sucesso!');

    } catch (error) {
      console.log('Erro no login:', error.code, error.message);

      const mensagens = {
        'auth/invalid-credential':
          'E-mail ou senha incorretos.',
        'auth/user-not-found':
          'Usuário não encontrado.',
        'auth/wrong-password':
          'Senha incorreta.',
        'auth/invalid-email':
          'E-mail inválido.',
        'auth/network-request-failed':
          'Verifique sua conexão com a internet.',
      };

      Alert.alert(
        'Falha no login',
        mensagens[error.code] || error.message
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
      >
        <Text style={styles.logo}>AIKO</Text>

        <Text style={styles.sub}>
          HOME SERVICE
        </Text>

        <Text style={styles.titulo}>
          Bem-vindo de volta!
        </Text>

        <Text style={styles.descricao}>
          Entre para encontrar ou oferecer serviços.
        </Text>

        <TextInput
          ref={emailRef}
          style={styles.input}
          placeholder="Seu e-mail"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          returnKeyType="next"
          onSubmitEditing={() => senhaRef.current?.focus()}
          selectionColor={CORES.primaria}
          underlineColorAndroid="transparent"
        />

        <TextInput
          ref={senhaRef}
          style={styles.input}
          placeholder="Sua senha"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          returnKeyType="done"
          onSubmitEditing={entrar}
          selectionColor={CORES.primaria}
          underlineColorAndroid="transparent"
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('RecuperarSenha')}
        >
          <Text style={styles.recuperar}>
            Esqueci minha senha
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.botao,
            loading && { opacity: 0.6 },
          ]}
          onPress={entrar}
          disabled={loading}
        >
          <Text style={styles.botaoTexto}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Cadastro')}
        >
          <Text style={styles.link}>
            Ainda não tem conta? Cadastre-se
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  scroll: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
    paddingBottom: 40,
    backgroundColor: CORES.fundo,
  },

  logo: {
    fontSize: 50,
    color: CORES.primaria,
    fontWeight: '900',
    textAlign: 'center',
  },

  sub: {
    textAlign: 'center',
    color: CORES.escura,
    letterSpacing: 3,
    marginBottom: 45,
  },

  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: CORES.escura,
  },

  descricao: {
    color: '#777777',
    marginVertical: 12,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 15,
    color: '#023E55',
    fontSize: 16,
    height: 62,
    includeFontPadding: true,
  },

  recuperar: {
    color: CORES.primaria,
    textAlign: 'right',
    marginTop: 15,
  },

  botao: {
    backgroundColor: CORES.primaria,
    padding: 17,
    borderRadius: 12,
    marginTop: 25,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  link: {
    textAlign: 'center',
    marginTop: 25,
    color: CORES.escura,
  },
});
