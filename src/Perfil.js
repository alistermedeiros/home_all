
import { useRef, useState } from 'react';

import {
    Alert,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { useAuth } from './AuthContext';
import { CORES } from './cores';

export default function Perfil({ navigation }) {
  const { usuario, sair, atualizarUsuario } = useAuth();

  const scrollRef = useRef(null);
  const inputsRef = useRef([]);

  const [nome, setNome] = useState(usuario?.nome || '');
  const [telefone, setTelefone] = useState(usuario?.telefone || '');
  const [cidade, setCidade] = useState(usuario?.cidade || '');
  const [bairro, setBairro] = useState(usuario?.bairro || '');
  const [descricao, setDescricao] = useState(usuario?.descricao || '');

  function focarInput(index) {
    const input = inputsRef.current[index];

    if (!input || !scrollRef.current) return;

    setTimeout(() => {
      input.measureInWindow((x, y, width, height) => {
        const { height: alturaTeclado } =
          Keyboard.metrics() || {};

        if (!alturaTeclado) return;

        const alturaTela =
          require('react-native').Dimensions.get('window').height;

        const limiteInferior =
          alturaTela - alturaTeclado - 30;

        const excesso = y + height - limiteInferior;

        if (excesso > 0) {
          scrollRef.current?.scrollTo({
            y: excesso + 35,
            animated: true,
          });
        }
      });
    }, 250);
  }

  async function salvar() {
    Keyboard.dismiss();

    try {
      await atualizarUsuario({
        nome,
        telefone,
        cidade,
        bairro,
        descricao,
      });

      Alert.alert('Sucesso', 'Perfil atualizado.');
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o perfil.');
    }
  }

  const campos = [
    ['Nome completo', nome, setNome],
    ['Telefone', telefone, setTelefone],
    ['Cidade', cidade, setCidade],
    ['Bairro', bairro, setBairro],
    ['Sobre mim', descricao, setDescricao],
  ];

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      automaticallyAdjustKeyboardInsets={true}
    >
      <Text style={styles.titulo}>Meu perfil</Text>

      <View style={styles.avatar}>
        <Text style={styles.avatarTexto}>
          {nome.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Text style={styles.email}>{usuario?.email}</Text>

      {campos.map(([label, value, setter], index) => (
        <View key={label}>
          <Text style={styles.label}>{label}</Text>

          <TextInput
            ref={ref => {
              inputsRef.current[index] = ref;
            }}
            style={[
              styles.input,
              label === 'Sobre mim' && styles.inputDescricao,
            ]}
            value={value}
            onChangeText={setter}
            onFocus={() => focarInput(index)}
            multiline={label === 'Sobre mim'}
            textAlignVertical={
              label === 'Sobre mim' ? 'top' : 'center'
            }
            returnKeyType={
              label === 'Sobre mim' ? 'default' : 'next'
            }
            blurOnSubmit={false}
            selectionColor={CORES.primaria}
          />
        </View>
      ))}

      <TouchableOpacity
        style={styles.botao}
        onPress={salvar}
      >
        <Text style={styles.botaoTexto}>
          Salvar alterações
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoSecundario}
        onPress={() => navigation.navigate('Localizacao')}
      >
        <Text style={styles.secundarioTexto}>
          Atualizar localização GPS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoSair}
        onPress={() =>
          Alert.alert(
            'Sair da conta',
            'Deseja sair?',
            [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Sair', onPress: sair },
            ]
          )
        }
      >
        <Text style={{ color: '#E05252', textAlign: 'center' }}>
          Sair da conta
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  conteudo: {
    padding: 20,
    paddingBottom: 50,
  },

  titulo: {
    fontSize: 25,
    color: CORES.escura,
    fontWeight: 'bold',
    marginVertical: 20,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 50,
    backgroundColor: CORES.primaria,
    alignSelf: 'center',
    justifyContent: 'center',
  },

  avatarTexto: {
    color: '#fff',
    fontSize: 35,
    textAlign: 'center',
  },

  email: {
    textAlign: 'center',
    color: '#777',
    marginVertical: 15,
  },

  label: {
    color: CORES.escura,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 7,
  },

  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CORES.borda,
    color: '#023E55',
    minHeight: 52,
    fontSize: 16,
  },

  inputDescricao: {
    minHeight: 110,
    paddingTop: 14,
  },

  botao: {
    backgroundColor: CORES.primaria,
    padding: 16,
    borderRadius: 11,
    marginTop: 25,
  },

  botaoTexto: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },

  botaoSecundario: {
    backgroundColor: '#E3F2F3',
    padding: 15,
    borderRadius: 11,
    marginTop: 12,
  },

  secundarioTexto: {
    color: CORES.escura,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  botaoSair: {
    padding: 20,
  },
});
