// App.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  SafeAreaView,
  Keyboard,
} from 'react-native';
import { Svg, Line, Circle } from 'react-native-svg';

/**
 * Banco de palavras com dica e categoria.
 */
const WORD_BANK = [
  { term: 'PIRAMIDE',     hint: 'Monumento do Egito',                          category: 'História' },
  { term: 'ORBITA',       hint: 'Trajetória ao redor de um astro',            category: 'Ciência' },
  { term: 'NEBULOSA',     hint: 'Berçário de estrelas',                       category: 'Astronomia' },
  { term: 'ABACATE',      hint: 'Fruta rica em gorduras boas',                category: 'Alimentos' },
  { term: 'CANGURU',      hint: 'Marsupial que salta',                        category: 'Animais' },
  { term: 'VULCAO',       hint: 'Montanha que cospe lava',                    category: 'Geografia' },
  { term: 'BAMBU',        hint: 'Planta favorita dos pandas',                 category: 'Botanica' },
  { term: 'PIXEL',        hint: 'Menor unidade de uma imagem digital',        category: 'Tecnologia' },
  { term: 'CRYPTOGRAFIA', hint: 'Arte de esconder mensagens',                 category: 'Segurança' },
  { term: 'GUITARRA',     hint: 'Instrumento de cordas do rock',              category: 'Música' },
  { term: 'SAMURAI',      hint: 'Guerreiro do Japão feudal',                  category: 'Cultura' },
  { term: 'CARAVELA',     hint: 'Embarcação das grandes navegações',          category: 'História' },
  { term: 'ARQUIPELAGO',  hint: 'Conjunto de ilhas',                          category: 'Geografia' },
  { term: 'CORAIS',       hint: 'Formam recifes no mar',                      category: 'Natureza' },
  { term: 'TUCANO',       hint: 'Ave de bico grande e colorido',              category: 'Animais' },
];

const MAX_ATTEMPTS = 7;

const normalize = (str) => (str || '').toUpperCase().replace(/[^A-Z]/g, '');

export default function App() {
  const [current, setCurrent] = useState(null);
  const [guessed, setGuessed] = useState(new Set());
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState('playing');
  const [input, setInput] = useState('');
  const [hintUsed, setHintUsed] = useState(false);

  const drawWord = () => {
    const idx = Math.floor(Math.random() * WORD_BANK.length);
    return WORD_BANK[idx];
  };

  const startNewGame = () => {
    setCurrent(drawWord());
    setGuessed(new Set());
    setAttempts(0);
    setStatus('playing');
    setInput('');
    setHintUsed(false);
    Keyboard.dismiss();
  };

  useEffect(() => {
    startNewGame();
  }, []);

  const displayWord = useMemo(() => {
    if (!current) return '';
    const letters = current.term.split('');
    return letters.map((ch) => (guessed.has(ch) ? ch : '_')).join(' ');
  }, [current, guessed]);

  const correctLetters = useMemo(() => {
    if (!current) return [];
    return [...guessed].filter((l) => current.term.includes(l));
  }, [guessed, current]);

  const wrongLetters = useMemo(() => {
    if (!current) return [];
    return [...guessed].filter((l) => !current.term.includes(l));
  }, [guessed, current]);

  useEffect(() => {
    if (!current) return;
    const allRevealed = current.term.split('').every((ch) => guessed.has(ch));
    if (allRevealed) {
      setStatus('won');
    } else if (attempts >= MAX_ATTEMPTS) {
      setStatus('lost');
    }
  }, [attempts, guessed, current]);

  const handleGuess = () => {
    if (status !== 'playing' || !current) return;

    const raw = normalize(input.trim());
    setInput('');

    if (!raw) {
      Alert.alert('Inválido', 'Digite uma letra ou chute a palavra.');
      return;
    }

    if (raw.length > 1) {
      if (raw === current.term) {
        setGuessed(new Set(current.term.split('')));
        setStatus('won');
      } else {
        setAttempts((prev) => prev + 2);
        Alert.alert('Quase!', 'Chute incorreto. (-2 tentativas)');
      }
      return;
    }

    const letter = raw[0];

    if (guessed.has(letter)) {
      Alert.alert('Atenção', 'Você já tentou essa letra!');
      return;
    }

    const next = new Set(guessed);
    next.add(letter);
    setGuessed(next);

    if (!current.term.includes(letter)) {
      setAttempts((prev) => prev + 1);
    }
  };

  const useHint = () => {
    if (status !== 'playing' || hintUsed) return;
    setHintUsed(true);
    setAttempts((prev) => prev + 1);
  };

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const onPressKey = (k) => {
    if (status !== 'playing') return;
    setInput(k);
    setTimeout(handleGuess, 0);
  };

  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - attempts);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Forca: Exploradores</Text>

      {current && (
        <View style={styles.metaBox}>
          <Text style={styles.metaText}>
            Categoria: <Text style={styles.metaStrong}>{current.category}</Text>
          </Text>
          <Text style={styles.metaText}>
            Dica:{" "}
            <Text style={styles.metaStrong}>
              {hintUsed ? current.hint : '— pressione “Dica” (custa 1 tentativa) —'}
            </Text>
          </Text>
        </View>
      )}

      <View style={styles.hangmanContainer}>
        <Svg width="220" height="260" viewBox="0 0 220 260">
          <Line x1="40" y1="240" x2="180" y2="240" stroke="#333" strokeWidth="5" />
          <Line x1="80" y1="240" x2="80" y2="20" stroke="#333" strokeWidth="5" />
          <Line x1="80" y1="20" x2="160" y2="20" stroke="#333" strokeWidth="5" />
          <Line x1="160" y1="20" x2="160" y2="50" stroke="#333" strokeWidth="5" />

          {attempts >= 1 && <Circle cx="160" cy="70" r="16" stroke="#333" strokeWidth="3" fill="none" />}
          {attempts >= 2 && <Line x1="160" y1="86" x2="160" y2="140" stroke="#333" strokeWidth="3" />}
          {attempts >= 3 && <Line x1="160" y1="100" x2="135" y2="120" stroke="#333" strokeWidth="3" />}
          {attempts >= 4 && <Line x1="160" y1="100" x2="185" y2="120" stroke="#333" strokeWidth="3" />}
          {attempts >= 5 && <Line x1="160" y1="140" x2="145" y2="175" stroke="#333" strokeWidth="3" />}
          {attempts >= 6 && <Line x1="160" y1="140" x2="175" y2="175" stroke="#333" strokeWidth="3" />}
          {attempts >= 7 && <Line x1="160" y1="50" x2="160" y2="54" stroke="#e74c3c" strokeWidth="3" />} {/* corda tensa final */}
        </Svg>
      </View>

      <Text style={styles.word}>{displayWord}</Text>

      {status === 'playing' && (
        <>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Letra ou palavra inteira"
              value={input}
              onChangeText={(v) => setInput(normalize(v))}
              autoCapitalize="characters"
              keyboardType="default"
              returnKeyType="send"
              onSubmitEditing={handleGuess}
            />
            <TouchableOpacity style={styles.button} onPress={handleGuess}>
              <Text style={styles.buttonText}>Chutar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.kbWrap}>
            {ALPHABET.map((k) => {
              const used = guessed.has(k);
              return (
                <TouchableOpacity
                  key={k}
                  style={[styles.key, used && styles.keyUsed]}
                  disabled={used}
                  onPress={() => onPressKey(k)}
                >
                  <Text style={[styles.keyText, used && styles.keyTextUsed]}>{k}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Botão de Dica */}
          <TouchableOpacity
            style={[styles.hintButton, hintUsed && styles.hintButtonDisabled]}
            onPress={useHint}
            disabled={hintUsed}
          >
            <Text style={styles.hintButtonText}>
              💡 Dica {hintUsed ? '(usada)' : '(-1 tentativa)'}
            </Text>
          </TouchableOpacity>
        </>
      )}

      {/* Letras tentadas */}
      <View style={styles.lettersContainer}>
        <Text style={styles.sectionTitle}>Letras usadas:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.lettersScroll}
        >
          {correctLetters.map((letter, i) => (
            <Text key={`c-${i}`} style={[styles.letter, styles.correctLetter]}>
              {letter}
            </Text>
          ))}
          {wrongLetters.map((letter, i) => (
            <Text key={`w-${i}`} style={[styles.letter, styles.wrongLetter]}>
              {letter}
            </Text>
          ))}
        </ScrollView>
      </View>

      {/* Fim de jogo */}
      {status !== 'playing' && current && (
        <View style={styles.messageContainer}>
          <Text style={status === 'won' ? styles.winText : styles.loseText}>
            {status === 'won' ? '🎉 Mandou bem! Você acertou!' : '💀 Fim de jogo!'}
          </Text>
          <Text style={styles.finalWord}>Palavra: {current.term}</Text>
          <Text style={styles.finalHint}>
            Dica: <Text style={styles.metaStrong}>{current.hint}</Text>
          </Text>
        </View>
      )}

      {/* Ações finais */}
      <TouchableOpacity style={styles.restartButton} onPress={startNewGame}>
        <Text style={styles.restartButtonText}>🔄 Novo Jogo</Text>
      </TouchableOpacity>

      <Text style={styles.attemptsText}>
        Tentativas restantes: {attemptsLeft}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7fbff', padding: 20, alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: '#1f2d3d', marginVertical: 8 },
  metaBox: {
    width: '100%',
    backgroundColor: '#eef6ff',
    borderColor: '#cfe2ff',
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  metaText: { fontSize: 14, color: '#2c3e50', marginVertical: 2 },
  metaStrong: { fontWeight: '700', color: '#0f4c81' },
  hangmanContainer: { marginVertical: 12 },
  word: { fontSize: 34, fontWeight: '800', letterSpacing: 8, color: '#1f2d3d', marginVertical: 14 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  input: {
    borderWidth: 2, borderColor: '#3498db', borderRadius: 8, padding: 12,
    fontSize: 18, width: 220, textAlign: 'center', marginRight: 10, letterSpacing: 1,
  },
  button: { backgroundColor: '#3498db', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 8 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '800' },
  kbWrap: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center',
    marginTop: 8, maxWidth: 360,
  },
  key: {
    borderWidth: 1, borderColor: '#cbd5e1', paddingVertical: 8, paddingHorizontal: 10,
    borderRadius: 8, minWidth: 34, alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  keyUsed: { backgroundColor: '#e2e8f0', borderColor: '#cbd5e1' },
  keyText: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  keyTextUsed: { color: '#64748b' },
  hintButton: {
    backgroundColor: '#fbba33', paddingVertical: 10, paddingHorizontal: 16,
    borderRadius: 10, marginTop: 10,
  },
  hintButtonDisabled: { backgroundColor: '#f8d27c' },
  hintButtonText: { color: '#1f2d3d', fontSize: 16, fontWeight: '800' },
  lettersContainer: { marginVertical: 12, width: '100%' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1f2d3d', marginBottom: 8 },
  lettersScroll: { flexDirection: 'row' },
  letter: {
    fontSize: 18, fontWeight: '800', paddingHorizontal: 8, marginHorizontal: 2, borderRadius: 6,
  },
  correctLetter: { backgroundColor: '#22c55e', color: 'white' },
  wrongLetter: { backgroundColor: '#ef4444', color: 'white' },
  messageContainer: { alignItems: 'center', marginVertical: 16 },
  winText: { fontSize: 24, fontWeight: '900', color: '#22c55e', marginBottom: 8 },
  loseText: { fontSize: 24, fontWeight: '900', color: '#ef4444', marginBottom: 8 },
  finalWord: { fontSize: 20, color: '#1f2d3d', marginTop: 4 },
  finalHint: { fontSize: 16, color: '#374151', marginTop: 4 },
  restartButton: {
    backgroundColor: '#7c3aed', paddingVertical: 12, paddingHorizontal: 26, borderRadius: 10, marginVertical: 8,
  },
  restartButtonText: { color: 'white', fontSize: 18, fontWeight: '900' },
  attemptsText: { fontSize: 14, color: '#6b7280', marginTop: 6 },
});
