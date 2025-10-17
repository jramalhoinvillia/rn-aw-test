import React, { memo, useMemo, useCallback } from 'react';
import {
  View,
  Text,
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
} from '../utils';
import LazyImage from './LazyImage';

interface PokemonCardProps {
  pokemon: Pokemon;
  onPress: (pokemon: Pokemon) => void;
}

/**
 * PokemonCard Component
 *
 * Optimized card component for displaying Pokemon information.
 * Uses React.memo to prevent unnecessary re-renders and LazyImage
 * for efficient image loading.
 *
 * Performance optimizations:
 * - React.memo with custom comparison
 * - useMemo for expensive computations
 * - useCallback for stable function references
 * - LazyImage for progressive image loading
 */
const PokemonCard: React.FC<PokemonCardProps> = memo(
  ({ pokemon, onPress }) => {
    const isDarkMode = useColorScheme() === 'dark';

    // Memoize style objects to prevent unnecessary re-renders
    const backgroundColor = useMemo(
      () => ({ backgroundColor: isDarkMode ? '#2a2a2a' : '#ffffff' }),
      [isDarkMode],
    );

    const textColor = useMemo(
      () => ({ color: isDarkMode ? '#ffffff' : '#000000' }),
      [isDarkMode],
    );

    const subtextColor = useMemo(
      () => ({ color: isDarkMode ? '#cccccc' : '#666666' }),
      [isDarkMode],
    );

    // Memoize computed values
    const primaryType = useMemo(
      () => pokemon.types[0]?.type.name || 'normal',
      [pokemon.types],
    );

    const typeColor = useMemo(
      () => getPokemonTypeColor(primaryType),
      [primaryType],
    );

    const imageUrl = useMemo(
      () => getPokemonImageUrl(pokemon.id),
      [pokemon.id],
    );

    // Memoize stats to avoid recalculation
    const stats = useMemo(
      () => ({
        hp: pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
        attack:
          pokemon.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
        defense:
          pokemon.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
      }),
      [pokemon.stats],
    );

    // Stable callback reference
    const handlePress = useCallback(() => {
      onPress(pokemon);
    }, [onPress, pokemon]);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          backgroundColor,
          { borderLeftColor: typeColor },
          pressed && styles.pressed,
        ]}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`Pokemon ${pokemon.name}`}
      >
        {/* Pokemon Image with Lazy Loading */}
        <View style={styles.imageContainer}>
          <LazyImage
            uri={imageUrl}
            width={70}
            height={70}
            resizeMode="contain"
            placeholderColor={isDarkMode ? '#3a3a3a' : '#f0f0f0'}
            loaderSize="small"
            loaderColor={typeColor}
          />
        </View>

        {/* Pokemon Info */}
        <View style={styles.infoContainer}>
          <View style={styles.headerRow}>
            <Text style={[styles.pokemonId, subtextColor]}>
              {formatPokemonId(pokemon.id)}
            </Text>
            <View style={styles.typesContainer}>
              {pokemon.types.slice(0, 2).map((typeSlot, index) => (
                <View
                  key={index}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: getPokemonTypeColor(typeSlot.type.name),
                    },
                  ]}
                >
                  <Text style={styles.typeText}>
                    {typeSlot.type.name.toUpperCase()}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={[styles.pokemonName, textColor]}>
            {formatPokemonName(pokemon.name)}
          </Text>

          {/* Stats Preview */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, subtextColor]}>HP</Text>
              <Text style={[styles.statValue, textColor]}>{stats.hp}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, subtextColor]}>ATK</Text>
              <Text style={[styles.statValue, textColor]}>{stats.attack}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, subtextColor]}>DEF</Text>
              <Text style={[styles.statValue, textColor]}>{stats.defense}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function for React.memo
    // Only re-render if pokemon id or onPress changes
    return (
      prevProps.pokemon.id === nextProps.pokemon.id &&
      prevProps.onPress === nextProps.onPress
    );
  },
);

PokemonCard.displayName = 'PokemonCard';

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
