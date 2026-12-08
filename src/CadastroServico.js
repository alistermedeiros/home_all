
import { useEffect, useRef, useState } from 'react';

import {
    Alert,
    Dimensions,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    addDoc,
    collection,
    serverTimestamp,
} from 'firebase/firestore';

import { useAuth } from './AuthContext';
import { CATEGORIAS, CORES } from './cores';
import { db } from './firebase';

export default function CadastroServico({ navigation, route }) {
  const { usuario } = useAuth();

  const scrollRef = useRef(null);
  const inputsRef = useRef([]);

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [cidade, setCidade] = useState('');
  const [bairro, setBairro] = useState('');
  const [endereco, setEndereco] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!route.params) return;

    const atualizarCampos = () => {
      if (route.params.latitude != null) {
        setLatitude(route.params.latitude);
      }

      if (route.params.longitude != null) {
        setLongitude(route.params.longitude);
      }

      if (route.params.cidade) setCidade(route.params.cidade);
      if (route.params.bairro) setBairro(route.params.bairro);
      if (route.params.endereco) setEndereco(route.params.endereco);
    };

    const timer = setTimeout(atualizarCampos, 0);
    return () => clearTimeout(timer);
  }, [route.params]);

  function focarInput(index) {
    setTimeout(() => {
      const input = inputsRef.current[index];

      if (!input || !scrollRef.current) return;

      input.measureInWindow((x, y, width, height) => {
        const teclado = Keyboard.metrics();

        if (!teclado) return;

        const alturaTela = Dimensions.get('window').height;

        const limiteInferior =
          alturaTela - teclado.height - 35;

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

    if (
      !titulo.trim() ||
      !categoria ||
      !descricao.trim() ||
      !cidade.trim()
    ) {
      Alert.alert(
        'Atenção',
        'Preencha título, categoria, descrição e cidade.'
      );
      return;
    }

    try {
      setSalvando(true);

      await addDoc(collection(db, 'servicos'), {
        prestadorId: usuario.uid,
        nomePrestador: usuario.nome,
        titulo,
        categoria,
        descricao,
        preco: preco ? Number(preco.replace(',', '.')) : null,
        cidade,
        bairro,
        endereco,
        latitude,
        longitude,
        imagens: [],
        ativo: true,
        mediaAvaliacoes: 0,
        totalAvaliacoes: 0,
        criadoEm: serverTimestamp(),
      });

      Alert.alert(
        'Sucesso!',
        'Seu serviço foi publicado.',
        [{
          text: 'OK',
          onPress: () => navigation.goBack(),
        }]
      );
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setSalvando(false);
    }
  }

  const campos = [
    {
      label: 'Nome do serviço *',
      placeholder: 'Ex: Pintura residencial',
      value: titulo,
      setter: setTitulo,
    },
    {
      label: 'Descrição *',
      placeholder: 'Descreva os serviços oferecidos...',
      value: descricao,
      setter: setDescricao,
      multiline: true,
    },
    {
      label: 'Preço (R$)',
      placeholder: 'Ex: 150,00',
      value: preco,
      setter: setPreco,
      keyboardType: 'decimal-pad',
    },
    {
      label: 'Cidade *',
      placeholder: 'Cidade',
      value: cidade,
      setter: setCidade,
    },
    {
      label: 'Bairro',
      placeholder: 'Bairro',
      value: bairro,
      setter: setBairro,
    },
    {
      label: 'Endereço ou região atendida',
      placeholder: 'Rua, número ou região',
      value: endereco,
      setter: setEndereco,
    },
  ];

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.titulo}>Oferecer serviço</Text>

      <Text style={styles.label}>Nome do serviço *</Text>
      <TextInput
        ref={ref => inputsRef.current[0] = ref}
        style={styles.input}
        placeholder="Ex: Pintura residencial"
        value={titulo}
        onChangeText={setTitulo}
        onFocus={() => focarInput(0)}
        returnKeyType="next"
      />

      <Text style={styles.label}>Categoria *</Text>

      <View style={styles.categorias}>
        {CATEGORIAS.map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => {
              Keyboard.dismiss();
              setCategoria(item);
            }}
            style={[
              styles.categoria,
              categoria === item && styles.selecionada,
            ]}
          >
            <Text style={{
              color: categoria === item ? '#fff' : CORES.escura
            }}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Descrição *</Text>
      <TextInput
        ref={ref => inputsRef.current[1] = ref}
        style={[styles.input, styles.multiline]}
        placeholder="Descreva os serviços oferecidos..."
        multiline
        value={descricao}
        onChangeText={setDescricao}
        onFocus={() => focarInput(1)}
      />

      <Text style={styles.label}>Preço (R$)</Text>
      <TextInput
        ref={ref => inputsRef.current[2] = ref}
        style={styles.input}
        placeholder="Ex: 150,00"
        keyboardType="decimal-pad"
        value={preco}
        onChangeText={setPreco}
        onFocus={() => focarInput(2)}
      />

      <Text style={styles.secao}>Localização do serviço</Text>

      {campos.slice(3).map((campo, i) => {
        const index = i + 3;

        return (
          <View key={campo.label}>
            <Text style={styles.label}>{campo.label}</Text>

            <TextInput
              ref={ref => inputsRef.current[index] = ref}
              style={styles.input}
              placeholder={campo.placeholder}
              value={campo.value}
              onChangeText={campo.setter}
              onFocus={() => focarInput(index)}
              returnKeyType="next"
            />
          </View>
        );
      })}

      <TouchableOpacity
        style={styles.botaoGPS}
        onPress={() => {
          Keyboard.dismiss();
          navigation.navigate('Localizacao', {
            selecionarServico: true,
          });
        }}
      >
        <Text style={styles.botaoGPSTexto}>
          📍 Selecionar localização pelo GPS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botao}
        disabled={salvando}
        onPress={salvar}
      >
        <Text style={styles.botaoTexto}>
          {salvando ? 'Publicando...' : 'Publicar serviço'}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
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
    fontWeight: 'bold',
    color: CORES.escura,
    marginVertical: 20,
  },

  label: {
    fontWeight: '600',
    color: CORES.escura,
    marginBottom: 8,
    marginTop: 15,
  },

  input: {
    backgroundColor: '#fff',
    borderRadius: 11,
    padding: 15,
    borderWidth: 1,
    borderColor: CORES.borda,
    color: '#023E55',
    fontSize: 16,
    minHeight: 52,
  },

  multiline: {
    height: 110,
    textAlignVertical: 'top',
  },

  categorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  categoria: {
    backgroundColor: '#fff',
    padding: 11,
    borderRadius: 9,
  },

  selecionada: {
    backgroundColor: CORES.primaria,
  },

  secao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: CORES.escura,
    marginTop: 28,
  },

  botaoGPS: {
    padding: 15,
    backgroundColor: '#E2F3F4',
    borderRadius: 10,
    marginTop: 15,
  },

  botaoGPSTexto: {
    color: CORES.escura,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  botao: {
    backgroundColor: CORES.primaria,
    padding: 17,
    borderRadius: 12,
    marginTop: 25,
  },

  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
