import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  useColorScheme,
} from 'react-native';
import { Pokemon } from '../types';
import { 
  getPokemonTypeColor, 
  formatPokemonName, 
  formatPokemonId,
  getPokemonImageUrl,
  createPokemonCardA11yLabel,
  createPokemonCardA11yHint,
  createImageA11yProps
} from '../utils';

interface PokemonCardProps {
  pokemon: Pokemon;
  onPress: (pokemon: Pokemon) => void;
}

const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon, onPress }) => {
  const isDarkMode = useColorScheme() === 'dark';
  
  const backgroundColor = {
    backgroundColor: isDarkMode ? '#2a2a2a' : '#ffffff',
  };
  
  const textColor = {
    color: isDarkMode ? '#ffffff' : '#000000',
  };
  
  const subtextColor = {
    color: isDarkMode ? '#cccccc' : '#666666',
  };

  const primaryType = pokemon.types[0]?.type.name || 'normal';
  const typeColor = getPokemonTypeColor(primaryType);

  // Extract stats for accessibility
  const hp = pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 0;
  const attack = pokemon.stats.find(s => s.stat.name === 'attack')?.base_stat || 0;
  const defense = pokemon.stats.find(s => s.stat.name === 'defense')?.base_stat || 0;
  const types = pokemon.types.map(t => t.type.name);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        backgroundColor,
        { borderLeftColor: typeColor },
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(pokemon)}
      accessibilityRole="button"
      accessibilityLabel={createPokemonCardA11yLabel(
        pokemon.name,
        pokemon.id,
        types,
        hp,
        attack,
        defense
      )}
      accessibilityHint={createPokemonCardA11yHint()}
      accessible={true}
    >
      {/* Pokemon Image */}
      <View style={styles.imageContainer} accessible={false}>
        <Image
          source={{ uri: getPokemonImageUrl(pokemon.id) }}
          style={styles.pokemonImage}
          resizeMode="contain"
          {...createImageA11yProps(`${formatPokemonName(pokemon.name)} sprite`, true)}
        />
      </View>

      {/* Pokemon Info */}
      <View style={styles.infoContainer} accessible={false}>
        <View style={styles.headerRow} accessible={false}>
          <Text style={[styles.pokemonId, subtextColor]} accessible={false}>
            {formatPokemonId(pokemon.id)}
          </Text>
          <View style={styles.typesContainer} accessible={false}>
            {pokemon.types.slice(0, 2).map((typeSlot, index) => (
              <View
                key={index}
                style={[
                  styles.typeChip,
                  { backgroundColor: getPokemonTypeColor(typeSlot.type.name) },
                ]}
                accessible={false}
              >
                <Text style={styles.typeText} accessible={false}>
                  {typeSlot.type.name.toUpperCase()}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={[styles.pokemonName, textColor]} accessible={false}>
          {formatPokemonName(pokemon.name)}
        </Text>

        {/* Stats Preview */}
        <View style={styles.statsContainer} accessible={false}>
          <View style={styles.statItem} accessible={false}>
            <Text style={[styles.statLabel, subtextColor]} accessible={false}>HP</Text>
            <Text style={[styles.statValue, textColor]} accessible={false}>
              {hp}
            </Text>
          </View>
          <View style={styles.statItem} accessible={false}>
            <Text style={[styles.statLabel, subtextColor]} accessible={false}>ATK</Text>
            <Text style={[styles.statValue, textColor]} accessible={false}>
              {attack}
            </Text>
          </View>
          <View style={styles.statItem} accessible={false}>
            <Text style={[styles.statLabel, subtextColor]} accessible={false}>DEF</Text>
            <Text style={[styles.statValue, textColor]} accessible={false}>
              {defense}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  imageContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pokemonImage: {
    width: 70,
    height: 70,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  pokemonId: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.7,
  },
  typesContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  typeChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  typeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  pokemonName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    opacity: 0.7,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
});

export default PokemonCard;