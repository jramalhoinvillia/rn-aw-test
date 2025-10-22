import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  IconButton,
  Chip,
  Portal,
  Dialog,
  useTheme,
} from 'react-native-paper';
import { useTeamStore, MAX_TEAM_SIZE, TeamMember } from '../store/teamStore';
import { Pokemon } from '../types';

export const TeamBuilderScreen = () => {
  const theme = useTheme();
  const { team, removeFromTeam, updateNickname, clearTeam, getTeamSize } =
    useTeamStore();
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [nickname, setNickname] = useState('');

  const handleRemove = (pokemonId: number) => {
    Alert.alert(
      'Remove Pokemon',
      'Are you sure you want to remove this Pokemon from your team?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFromTeam(pokemonId),
        },
      ],
    );
  };

  const handleClearTeam = () => {
    if (team.length === 0) return;

    Alert.alert(
      'Clear Team',
      'Are you sure you want to remove all Pokemon from your team?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearTeam },
      ],
    );
  };

  const handleEditNickname = (member: TeamMember) => {
    setEditingMember(member);
    setNickname(member.nickname || '');
  };

  const handleSaveNickname = () => {
    if (editingMember) {
      updateNickname(editingMember.pokemon.id, nickname);
      setEditingMember(null);
      setNickname('');
    }
  };

  const calculateTeamStats = () => {
    if (team.length === 0)
      return { totalHP: 0, totalAttack: 0, totalDefense: 0, avgLevel: 0 };

    const totalHP = team.reduce((sum, member) => {
      const hpStat = member.pokemon.stats.find(s => s.stat.name === 'hp');
      return sum + (hpStat?.base_stat || 0);
    }, 0);

    const totalAttack = team.reduce((sum, member) => {
      const attackStat = member.pokemon.stats.find(
        s => s.stat.name === 'attack',
      );
      return sum + (attackStat?.base_stat || 0);
    }, 0);

    const totalDefense = team.reduce((sum, member) => {
      const defenseStat = member.pokemon.stats.find(
        s => s.stat.name === 'defense',
      );
      return sum + (defenseStat?.base_stat || 0);
    }, 0);

    return {
      totalHP,
      totalAttack,
      totalDefense,
      avgHP: Math.round(totalHP / team.length),
      avgAttack: Math.round(totalAttack / team.length),
      avgDefense: Math.round(totalDefense / team.length),
    };
  };

  const getTypeDistribution = () => {
    const typeCount: Record<string, number> = {};

    team.forEach(member => {
      member.pokemon.types.forEach(t => {
        const typeName = t.type.name;
        typeCount[typeName] = (typeCount[typeName] || 0) + 1;
      });
    });

    return Object.entries(typeCount)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count }));
  };

  const renderTeamMember = ({ item }: { item: TeamMember }) => {
    const imageUrl =
      item.pokemon.sprites.other?.['official-artwork']?.front_default ||
      item.pokemon.sprites.front_default;
    const types = item.pokemon.types.map(t => t.type.name);

    return (
      <Card style={styles.memberCard}>
        <View style={styles.memberContent}>
          <View style={styles.memberImageContainer}>
            {imageUrl && (
              <Image
                source={{ uri: imageUrl }}
                style={styles.memberImage}
                resizeMode="contain"
              />
            )}
            <Text style={styles.positionBadge}>#{item.position + 1}</Text>
          </View>

          <View style={styles.memberInfo}>
            <Text variant="titleMedium">
              {item.nickname || item.pokemon.name}
            </Text>
            {item.nickname && (
              <Text variant="bodySmall" style={styles.realName}>
                ({item.pokemon.name})
              </Text>
            )}
            <View style={styles.typesContainer}>
              {types.map(type => (
                <Chip
                  key={type}
                  mode="flat"
                  compact
                  style={[
                    styles.typeChip,
                    { backgroundColor: theme.colors.surfaceVariant },
                  ]}
                >
                  {type}
                </Chip>
              ))}
            </View>
            <View style={styles.statsContainer}>
              <Text variant="bodySmall">
                HP:{' '}
                {item.pokemon.stats.find(s => s.stat.name === 'hp')
                  ?.base_stat || 0}{' '}
                • ATK:{' '}
                {item.pokemon.stats.find(s => s.stat.name === 'attack')
                  ?.base_stat || 0}{' '}
                • DEF:{' '}
                {item.pokemon.stats.find(s => s.stat.name === 'defense')
                  ?.base_stat || 0}
              </Text>
            </View>
          </View>

          <View style={styles.memberActions}>
            <IconButton
              icon="pencil"
              size={20}
              onPress={() => handleEditNickname(item)}
            />
            <IconButton
              icon="delete"
              size={20}
              onPress={() => handleRemove(item.pokemon.id)}
            />
          </View>
        </View>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text variant="headlineSmall" style={styles.emptyTitle}>
        Your Team is Empty
      </Text>
      <Text variant="bodyMedium" style={styles.emptyText}>
        Add Pokemon to your team from the Pokemon list to get started!
      </Text>
      <Text variant="bodySmall" style={styles.emptyHint}>
        Maximum team size: {MAX_TEAM_SIZE} Pokemon
      </Text>
    </View>
  );

  const stats = calculateTeamStats();
  const typeDistribution = getTypeDistribution();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall">
          My Team ({getTeamSize()}/{MAX_TEAM_SIZE})
        </Text>
        {team.length > 0 && (
          <Button
            mode="outlined"
            onPress={handleClearTeam}
            icon="delete-sweep"
            compact
          >
            Clear All
          </Button>
        )}
      </View>

      {team.length > 0 && (
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.statsTitle}>
              Team Statistics
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>
                  Avg HP
                </Text>
                <Text variant="titleMedium">{stats.avgHP}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>
                  Avg Attack
                </Text>
                <Text variant="titleMedium">{stats.avgAttack}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>
                  Avg Defense
                </Text>
                <Text variant="titleMedium">{stats.avgDefense}</Text>
              </View>
            </View>

            {typeDistribution.length > 0 && (
              <View style={styles.typeDistribution}>
                <Text variant="titleSmall" style={styles.typeTitle}>
                  Type Coverage
                </Text>
                <View style={styles.typeList}>
                  {typeDistribution.map(({ type, count }) => (
                    <Chip
                      key={type}
                      mode="outlined"
                      compact
                      style={styles.typeDistChip}
                    >
                      {type} ({count})
                    </Chip>
                  ))}
                </View>
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={team}
        keyExtractor={item => item.pokemon.id.toString()}
        renderItem={renderTeamMember}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Portal>
        <Dialog
          visible={!!editingMember}
          onDismiss={() => setEditingMember(null)}
        >
          <Dialog.Title>Edit Nickname</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={styles.dialogLabel}>
              {editingMember?.pokemon.name}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.onSurface,
                },
              ]}
              value={nickname}
              onChangeText={setNickname}
              placeholder="Enter nickname (optional)"
              placeholderTextColor={theme.colors.onSurfaceDisabled}
              maxLength={20}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditingMember(null)}>Cancel</Button>
            <Button onPress={handleSaveNickname}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    opacity: 0.7,
    marginBottom: 4,
  },
  typeDistribution: {
    marginTop: 8,
  },
  typeTitle: {
    marginBottom: 8,
  },
  typeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeDistChip: {
    marginRight: 4,
    marginBottom: 4,
  },
  listContent: {
    flexGrow: 1,
  },
  memberCard: {
    marginBottom: 12,
  },
  memberContent: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  memberImageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  memberImage: {
    width: 80,
    height: 80,
  },
  positionBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 'bold',
  },
  memberInfo: {
    flex: 1,
  },
  realName: {
    opacity: 0.7,
    marginTop: 2,
  },
  typesContainer: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 4,
  },
  typeChip: {
    height: 24,
  },
  statsContainer: {
    marginTop: 6,
  },
  memberActions: {
    flexDirection: 'row',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 16,
  },
  emptyHint: {
    textAlign: 'center',
    opacity: 0.5,
  },
  dialogLabel: {
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
});
