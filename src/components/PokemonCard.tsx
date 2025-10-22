import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  useColorScheme,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Pokemon } from '../types';
import {
  getPokemonTypeColor,
  formatPokemonName,
  formatPokemonId,
  getPokemonImageUrl,
} from '../utils';
import { useTeamStore } from '../store/teamStore';

interface PokemonCardProps {
  pokemon: Pokemon;
  onPress: (pokemon: Pokemon) => void;
  showTeamActions?: boolean;
}

const PokemonCard: React.FC<PokemonCardProps> = ({
  pokemon,
  onPress,
  showTeamActions = true,
}) => {
  const isDarkMode = useColorScheme() === 'dark';
  const { addToTeam, removeFromTeam, isInTeam, isFull } = useTeamStore();
  const [addingToTeam, setAddingToTeam] = useState(false);

  const inTeam = isInTeam(pokemon.id);
  const teamFull = isFull();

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

  const handleAddToTeam = () => {
    if (inTeam) {
      Alert.alert(
        'Remove from Team',
        `Remove ${formatPokemonName(pokemon.name)} from your team?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => removeFromTeam(pokemon.id),
          },
        ],
      );
    } else {
      const success = addToTeam(pokemon);
      if (success) {
        setAddingToTeam(true);
        setTimeout(() => setAddingToTeam(false), 1000);
      } else {
        Alert.alert(
          'Team Full',
          'Your team is already full (6 Pokemon maximum).',
        );
      }
    }
  };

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
      accessibilityLabel={`Pokemon ${pokemon.name}`}
    >
      {/* Pokemon Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: getPokemonImageUrl(pokemon.id) }}
          style={styles.pokemonImage}
          resizeMode="contain"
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
                  { backgroundColor: getPokemonTypeColor(typeSlot.type.name) },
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
            <Text style={[styles.statValue, textColor]}>
              {pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 0}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, subtextColor]}>ATK</Text>
            <Text style={[styles.statValue, textColor]}>
              {pokemon.stats.find(s => s.stat.name === 'attack')?.base_stat ||
                0}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, subtextColor]}>DEF</Text>
            <Text style={[styles.statValue, textColor]}>
              {pokemon.stats.find(s => s.stat.name === 'defense')?.base_stat ||
                0}
            </Text>
          </View>
        </View>
      </View>

      {/* Team Action Button */}
      {showTeamActions && (
        <TouchableOpacity
          style={[
            styles.teamButton,
            inTeam ? styles.teamButtonRemove : styles.teamButtonAdd,
            !inTeam && teamFull && styles.teamButtonDisabled,
            addingToTeam && styles.teamButtonAdding,
          ]}
          onPress={handleAddToTeam}
          disabled={!inTeam && teamFull}
        >
          <Text style={styles.teamButtonText}>
            {addingToTeam ? '✓' : inTeam ? '−' : '+'}
          </Text>
        </TouchableOpacity>
      )}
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
  teamButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  teamButtonAdd: {
    backgroundColor: '#4caf50',
  },
  teamButtonRemove: {
    backgroundColor: '#f44336',
  },
  teamButtonDisabled: {
    backgroundColor: '#cccccc',
    opacity: 0.5,
  },
  teamButtonAdding: {
    backgroundColor: '#2196f3',
  },
  teamButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default PokemonCard;
