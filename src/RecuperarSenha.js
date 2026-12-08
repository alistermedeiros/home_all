import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { CORES } from './cores';

export default function RecuperarSenha({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>AIKO</Text>
      <Text style={styles.titulo}>Recuperação desativada</Text>
      <Text style={styles.descricao}>
        A recuperação de senha está temporariamente indisponível para testes.
      </Text>

      <TouchableOpacity
        style={styles.botao}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.botaoTexto}>Voltar para o login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: CORES.fundo,
  },
  logo: {
    fontSize: 45,
    fontWeight: '900',
    color: CORES.primaria,
    textAlign: 'center',
    marginBottom: 35,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: CORES.escura,
    textAlign: 'center',
  },
  descricao: {
    color: '#777',
    marginTop: 10,
    textAlign: 'center',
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
});
