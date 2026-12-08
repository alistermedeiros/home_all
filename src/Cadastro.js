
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

export default function Cadastro({ navigation }) {
  const { cadastrar } = useAuth();
  const isDark = useColorScheme() === 'dark';

  const nomeRef = useRef(null);
  const emailRef = useRef(null);
  const telefoneRef = useRef(null);
  const senhaRef = useRef(null);
  const confirmarRef = useRef(null);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);

  async function registrar() {
    if (!nome.trim() || !email.trim() || !senha) {
      return Alert.alert('Atenção', 'Preencha os campos obrigatórios.');
    }

    if (senha.length < 6) {
      return Alert.alert('Senha inválida', 'Use pelo menos 6 caracteres.');
    }

    if (senha !== confirmar) {
      return Alert.alert('Atenção', 'As senhas não coincidem.');
    }

    try {
      setLoading(true);

      await cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        senha,
      });

    } catch (error) {
      console.log('Erro no cadastro:', error);

      const mensagens = {
        'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
        'auth/invalid-email': 'Informe um e-mail válido.',
        'auth/weak-password': 'A senha é muito fraca.',
        'auth/network-request-failed': 'Verifique sua conexão com a internet.',
      };

      Alert.alert(
        'Erro ao cadastrar',
        mensagens[error.code] || 'Não foi possível criar sua conta.'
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

        <Text style={styles.sub}>HOME SERVICE</Text>

        <Text style={styles.titulo}>Crie sua conta</Text>

        <Text style={styles.descricao}>
          Encontre profissionais ou ofereça seus serviços.
        </Text>

        <TextInput
          ref={nomeRef}
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          value={nome}
          onChangeText={setNome}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />

        <TextInput
          ref={emailRef}
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          returnKeyType="next"
          onSubmitEditing={() => telefoneRef.current?.focus()}
        />

        <TextInput
          ref={telefoneRef}
          style={styles.input}
          placeholder="Telefone"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          keyboardType="phone-pad"
          value={telefone}
          onChangeText={setTelefone}
          returnKeyType="next"
          onSubmitEditing={() => senhaRef.current?.focus()}
        />

        <TextInput
          ref={senhaRef}
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          returnKeyType="next"
          onSubmitEditing={() => confirmarRef.current?.focus()}
        />

        <TextInput
          ref={confirmarRef}
          style={styles.input}
          placeholder="Confirmar senha"
          placeholderTextColor={isDark ? '#A0A0A0' : '#666666'}
          secureTextEntry
          value={confirmar}
          onChangeText={setConfirmar}
          returnKeyType="done"
          onSubmitEditing={registrar}
        />

        <TouchableOpacity
          style={[styles.botao, loading && { opacity: 0.6 }]}
          onPress={registrar}
          disabled={loading}
        >
          <Text style={styles.botaoTexto}>
            {loading ? 'Cadastrando...' : 'Criar conta'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.link}>
            Já tenho uma conta. Entrar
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
    fontSize: 48,
    fontWeight: '900',
    color: CORES.primaria,
    textAlign: 'center',
  },

  sub: {
    textAlign: 'center',
    color: CORES.escura,
    letterSpacing: 3,
    marginBottom: 35,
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
    marginTop: 13,
    borderWidth: 1,
    borderColor: CORES.borda,
    color: '#023E55',
    fontSize: 16,
    height: 60,
    includeFontPadding: true,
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
    color: CORES.escura,
    marginTop: 25,
  },
});
