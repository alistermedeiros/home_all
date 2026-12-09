import { useEffect, useRef, useState } from 'react';

import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';

import {
    addDoc,
    collection,
    serverTimestamp,
} from 'firebase/firestore';

import { useAuth } from './AuthContext';
import { CATEGORIAS, CORES } from './cores';
import { db } from './firebase';

const CLOUDINARY_CLOUD_NAME = 'ejriv40j';
const CLOUDINARY_UPLOAD_PRESET = 'aiko_servicos';
const LIMITE_IMAGENS = 5;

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
  const [imagens, setImagens] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [progressoUpload, setProgressoUpload] = useState('');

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
        const limiteInferior = alturaTela - teclado.height - 35;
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

  async function selecionarImagens() {
    try {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso às fotos para adicionar imagens ao seu serviço.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        allowsEditing: false,
        quality: 0.85,
      });

      if (resultado.canceled || !resultado.assets?.length) return;

      const vagas = LIMITE_IMAGENS - imagens.length;

      if (vagas <= 0) {
        Alert.alert('Limite atingido', `Você pode adicionar até ${LIMITE_IMAGENS} fotos por serviço.`);
        return;
      }

      const selecionadas = resultado.assets.slice(0, vagas);
      setImagens(anteriores => [...anteriores, ...selecionadas]);

      if (resultado.assets.length > vagas) {
        Alert.alert(
          'Limite de fotos',
          `Foram adicionadas apenas ${vagas} foto(s). O limite é de ${LIMITE_IMAGENS} por serviço.`
        );
      }
    } catch (erro) {
      console.log('Erro ao selecionar imagens:', erro);
      Alert.alert('Erro', 'Não foi possível abrir a galeria do celular.');
    }
  }

  function removerImagem(indice) {
    setImagens(anteriores => anteriores.filter((_, i) => i !== indice));
  }

  async function enviarImagemCloudinary(imagem, indice, total) {
    const formulario = new FormData();

    // Expo SDK 58 exige um Blob/File no FormData, não o objeto { uri, type, name }.
    const arquivo = new File(imagem.uri);
    formulario.append('file', arquivo);
    formulario.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const resposta = await expoFetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formulario,
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.secure_url) {
      throw new Error(
        resultado?.error?.message || `Falha ao enviar a foto ${indice + 1} de ${total}.`
      );
    }

    return resultado.secure_url;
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

    if (!usuario?.uid) {
      Alert.alert('Sessão expirada', 'Entre novamente na sua conta para publicar o serviço.');
      return;
    }

    try {
      setSalvando(true);

      const urlsImagens = [];

      for (let i = 0; i < imagens.length; i += 1) {
        setProgressoUpload(`Enviando foto ${i + 1} de ${imagens.length}...`);
        const url = await enviarImagemCloudinary(imagens[i], i, imagens.length);
        urlsImagens.push(url);
      }

      setProgressoUpload('Salvando serviço...');

      await addDoc(collection(db, 'servicos'), {
        prestadorId: usuario.uid,
        nomePrestador: usuario.nome || '',
        titulo: titulo.trim(),
        categoria,
        descricao: descricao.trim(),
        preco: preco ? Number(preco.replace(',', '.')) : null,
        cidade: cidade.trim(),
        bairro: bairro.trim(),
        endereco: endereco.trim(),
        latitude,
        longitude,
        imagens: urlsImagens,
        ativo: true,
        mediaAvaliacoes: 0,
        totalAvaliacoes: 0,
        criadoEm: serverTimestamp(),
      });

      Alert.alert(
        'Sucesso!',
        'Seu serviço foi publicado com as fotos.',
        [{
          text: 'OK',
          onPress: () => navigation.goBack(),
        }]
      );
    } catch (error) {
      console.log('Erro ao publicar serviço:', error);
      Alert.alert(
        'Erro ao publicar',
        error.message || 'Não foi possível publicar o serviço. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setSalvando(false);
      setProgressoUpload('');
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

      <Text style={styles.label}>Fotos do serviço (até {LIMITE_IMAGENS})</Text>
      <Text style={styles.ajudaFotos}>
        Adicione fotos reais do seu trabalho para atrair clientes.
      </Text>

      <View style={styles.galeria}>
        {imagens.map((imagem, indice) => (
          <View key={imagem.assetId || imagem.uri} style={styles.fotoContainer}>
            <Image source={{ uri: imagem.uri }} style={styles.fotoSelecionada} />
            <TouchableOpacity
              style={styles.removerFoto}
              onPress={() => removerImagem(indice)}
              accessibilityRole="button"
              accessibilityLabel="Remover foto"
            >
              <Text style={styles.removerFotoTexto}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        {imagens.length < LIMITE_IMAGENS && (
          <TouchableOpacity
            style={styles.adicionarFoto}
            onPress={selecionarImagens}
            disabled={salvando}
          >
            <Text style={styles.adicionarFotoIcone}>＋</Text>
            <Text style={styles.adicionarFotoTexto}>Adicionar fotos</Text>
          </TouchableOpacity>
        )}
      </View>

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
        disabled={salvando}
      >
        <Text style={styles.botaoGPSTexto}>
          📍 Selecionar localização pelo GPS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.botao, salvando && styles.botaoDesabilitado]}
        disabled={salvando}
        onPress={salvar}
      >
        {salvando ? (
          <View style={styles.carregando}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.botaoTexto}>
              {progressoUpload || 'Publicando...'}
            </Text>
          </View>
        ) : (
          <Text style={styles.botaoTexto}>Publicar serviço</Text>
        )}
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

  ajudaFotos: {
    color: CORES.textoSecundario,
    fontSize: 12,
    marginBottom: 10,
  },

  galeria: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },

  fotoContainer: {
    position: 'relative',
  },

  fotoSelecionada: {
    width: 94,
    height: 94,
    borderRadius: 10,
    backgroundColor: '#E6F2F3',
  },

  removerFoto: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: '#D9534F',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },

  removerFotoTexto: {
    color: '#fff',
    fontSize: 19,
    lineHeight: 21,
    fontWeight: 'bold',
  },

  adicionarFoto: {
    width: 112,
    height: 94,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: CORES.primaria,
    backgroundColor: '#EAF6F6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },

  adicionarFotoIcone: {
    color: CORES.primaria,
    fontSize: 25,
    fontWeight: 'bold',
  },

  adicionarFotoTexto: {
    color: CORES.escura,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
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
    minHeight: 56,
    justifyContent: 'center',
  },

  botaoDesabilitado: {
    opacity: 0.75,
  },

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
