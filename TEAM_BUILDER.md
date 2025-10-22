# Team Builder Documentation

## Overview

The Team Builder feature allows users to create and manage a team of up to 6 Pokemon, providing a complete team management experience with statistics, type coverage analysis, and customization options.

## Features

### Team Management
- **Add Pokemon**: Add Pokemon to your team directly from the Pokemon list
- **Remove Pokemon**: Remove Pokemon from your team with confirmation
- **Maximum Size**: Teams are limited to 6 Pokemon (standard Pokemon game rules)
- **Persistent Storage**: Teams are saved locally and persist across app sessions
- **Nickname Support**: Customize Pokemon with nicknames

### Team Statistics
- **Average Stats**: View average HP, Attack, and Defense across your team
- **Type Coverage**: See type distribution across your team
- **Team Size Indicator**: Always know how many Pokemon are in your team

### User Interface
- **Visual Feedback**: Clear indicators when adding/removing Pokemon
- **Position Badges**: Each Pokemon shows its position in the team (#1-#6)
- **Empty State**: Helpful guidance when team is empty
- **Confirmation Dialogs**: Prevent accidental removals

## Usage

### Adding Pokemon to Team

From the Pokemon List screen, each Pokemon card displays a team action button:

- **Green Plus (+)**: Add Pokemon to team (available when team has space)
- **Red Minus (−)**: Remove Pokemon from team (shown when Pokemon is in team)
- **Gray Plus**: Team is full (button disabled)
- **Blue Checkmark**: Briefly shown after successfully adding

**Steps:**
1. Browse the Pokemon list
2. Tap the **+** button on any Pokemon card
3. Pokemon is immediately added to your team
4. A checkmark animation confirms the action

### Viewing Your Team

Navigate to the **My Team** tab to:
- View all team members with their stats
- See team statistics and type coverage
- Edit nicknames or remove Pokemon

### Managing Team Members

#### Editing Nicknames
1. Tap the **pencil icon** on a team member
2. Enter a nickname (optional, max 20 characters)
3. Tap **Save** to confirm

#### Removing Pokemon
1. Tap the **trash icon** on a team member
2. Confirm the removal in the dialog
3. Pokemon is removed and remaining members are reordered

#### Clearing Entire Team
1. Tap **Clear All** button in the header
2. Confirm the action in the dialog
3. All Pokemon are removed from the team

## Architecture

### State Management

**Store: `teamStore.ts`**

Uses Zustand with AsyncStorage persistence:

```typescript
interface TeamState {
  team: TeamMember[];
  addToTeam: (pokemon: Pokemon, nickname?: string) => boolean;
  removeFromTeam: (pokemonId: number) => void;
  updateNickname: (pokemonId: number, nickname: string) => void;
  reorderTeam: (fromPosition: number, toPosition: number) => void;
  clearTeam: () => void;
  isInTeam: (pokemonId: number) => boolean;
  isFull: () => boolean;
  getTeamSize: () => number;
}
```

**Key Features:**
- Persistent storage with AsyncStorage
- Automatic position management
- Duplicate prevention
- Maximum size enforcement

### Components

#### TeamBuilderScreen
Main screen component showing team overview and management interface.

**Features:**
- Team member list with FlatList
- Team statistics card
- Type coverage analysis
- Nickname editing dialog
- Empty state UI

#### PokemonCard (Enhanced)
Updated with team management capabilities.

**New Props:**
- `showTeamActions?: boolean` - Toggle team action buttons (default: true)

**Features:**
- Add/remove button overlay
- Visual feedback animations
- Team full state handling

## UI Components

### Team Statistics Card

Displays aggregated team information:

```
┌──────────────────────────────┐
│   Team Statistics            │
├──────────────────────────────┤
│  Avg HP    Avg ATK  Avg DEF  │
│    45        55        48     │
│                               │
│  Type Coverage                │
│  Fire (2)  Water (1)          │
│  Grass (1) Electric (2)       │
└──────────────────────────────┘
```

### Team Member Card

Shows individual Pokemon with actions:

```
┌──────────────────────────────┐
│  [Image] #1                  │
│                               │
│  Pikachu (Sparky)            │
│  ⚡ Electric                 │
│  HP: 35 • ATK: 55 • DEF: 40  │
│                    [✏️] [🗑️]  │
└──────────────────────────────┘
```

## Statistics Calculations

### Average Stats

```typescript
avgHP = sum(all HP stats) / team.length
avgAttack = sum(all Attack stats) / team.length
avgDefense = sum(all Defense stats) / team.length
```

### Type Coverage

Counts each type across all Pokemon in the team:

```typescript
typeCount = {}
for each member:
  for each type:
    typeCount[type] += 1
```

Results are sorted by frequency (most common first).

## Best Practices

### Team Building Tips

1. **Type Diversity**: Build a balanced team with different types
2. **Stat Balance**: Mix high HP tanks with high Attack sweepers
3. **Coverage**: Ensure your team covers multiple type matchups
4. **Nicknames**: Use memorable nicknames to personalize your team

### Development Tips

1. **Immutable Updates**: Store uses immutable state updates
2. **Position Management**: Positions auto-adjust on removal
3. **Storage Keys**: Team data stored under `pokemon-team-storage`
4. **Error Handling**: All actions include confirmation dialogs

## Future Enhancements

Potential improvements for the team builder:

1. **Team Presets**: Save multiple teams
2. **Import/Export**: Share teams via codes or files
3. **Battle Simulator**: Simulate battles between teams
4. **Type Effectiveness**: Calculate team weaknesses and resistances
5. **Move Sets**: Add move management for each Pokemon
6. **Competitive Tiers**: Team building for different competitive tiers
7. **Team Validation**: Check team legality for official formats
8. **Team Rating**: Calculate team strength and balance scores

## Testing

### Manual Testing Checklist

- [ ] Add Pokemon to empty team
- [ ] Add Pokemon until team is full (6)
- [ ] Attempt to add 7th Pokemon (should be blocked)
- [ ] Remove Pokemon from team
- [ ] Edit Pokemon nickname
- [ ] Clear entire team
- [ ] Team persists after app restart
- [ ] Statistics calculate correctly
- [ ] Type coverage displays properly
- [ ] Empty state shows when team is cleared
- [ ] All confirmation dialogs work

### Unit Testing

Test coverage should include:

```typescript
describe('teamStore', () => {
  it('adds Pokemon to team');
  it('prevents duplicate Pokemon');
  it('enforces maximum team size');
  it('removes Pokemon from team');
  it('updates nicknames');
  it('checks if Pokemon is in team');
  it('clears entire team');
});
```

## API Reference

### useTeamStore Hook

```typescript
const {
  team,                    // TeamMember[]
  addToTeam,              // (pokemon: Pokemon, nickname?: string) => boolean
  removeFromTeam,         // (pokemonId: number) => void
  updateNickname,         // (pokemonId: number, nickname: string) => void
  clearTeam,              // () => void
  isInTeam,               // (pokemonId: number) => boolean
  isFull,                 // () => boolean
  getTeamSize,            // () => number
} = useTeamStore();
```

### TeamMember Interface

```typescript
interface TeamMember {
  pokemon: Pokemon;      // Full Pokemon object
  nickname?: string;     // Optional custom nickname
  position: number;      // Position in team (0-5)
}
```

## Troubleshooting

### Common Issues

**Team not persisting after app restart:**
- Check AsyncStorage permissions
- Verify storage key: `pokemon-team-storage`
- Check for AsyncStorage errors in console

**Add button not responding:**
- Verify team isn't full (6 Pokemon)
- Check if Pokemon is already in team
- Look for console errors

**Statistics showing incorrect values:**
- Verify Pokemon data structure
- Check stat name matching ('hp', 'attack', 'defense')
- Ensure team array is not empty

**Type coverage not displaying:**
- Verify Pokemon types array is populated
- Check type.name field exists
- Ensure types are being extracted correctly

## Performance Considerations

- **AsyncStorage**: Async operations don't block UI
- **FlatList**: Efficient rendering for team list
- **Memoization**: Consider memoizing stats calculations for large teams
- **Image Loading**: Pokemon images cached by React Native

## Accessibility

- **Screen Readers**: All buttons have accessibility labels
- **Touch Targets**: Buttons meet minimum 44x44 pt requirement
- **Contrast**: Text and buttons have sufficient contrast
- **Feedback**: Visual and haptic feedback for actions

## Related Files

```
src/
├── store/
│   └── teamStore.ts              # Team state management
├── screens/
│   └── TeamBuilderScreen.tsx     # Main team builder UI
├── components/
│   └── PokemonCard.tsx           # Enhanced with team actions
├── navigation/
│   └── AppNavigator.tsx          # Navigation with team tab
└── types/
    └── index.ts                  # TypeScript definitions
```

## Contributing

When contributing to the team builder feature:

1. Follow existing code style and patterns
2. Update documentation for new features
3. Add unit tests for new functionality
4. Test on both iOS and Android
5. Consider performance implications
6. Maintain backward compatibility with stored teams

## License

This feature is part of the rn-aw-test project and follows the project's MIT License.
