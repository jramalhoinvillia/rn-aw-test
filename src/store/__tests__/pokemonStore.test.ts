import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePokemonStore } from '../pokemonStore';
import pokemonApi from '../../utils/pokemonApi';
import type { Pokemon, PokemonSpecies, EvolutionChain, Type } from '../../types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

// Mock pokemonApi
jest.mock('../../utils/pokemonApi');

describe('pokemonStore', () => {
  // Mock data
  const mockPokemon: Pokemon = {
    id: 1,
    name: 'bulbasaur',
    height: 7,
    weight: 69,
    base_experience: 64,
    sprites: {
      front_default: 'https://example.com/bulbasaur.png',
      other: {
        'official-artwork': {
          front_default: 'https://example.com/bulbasaur-official.png',
        },
      },
    },
    types: [
      { slot: 1, type: { name: 'grass', url: 'https://pokeapi.co/api/v2/type/12/' } },
      { slot: 2, type: { name: 'poison', url: 'https://pokeapi.co/api/v2/type/4/' } },
    ],
    stats: [
      { base_stat: 45, effort: 0, stat: { name: 'hp', url: '' } },
      { base_stat: 49, effort: 0, stat: { name: 'attack', url: '' } },
      { base_stat: 49, effort: 0, stat: { name: 'defense', url: '' } },
    ],
    abilities: [],
    moves: [],
  };

  const mockPokemon2: Pokemon = {
    ...mockPokemon,
    id: 2,
    name: 'ivysaur',
  };

  const mockSpecies: PokemonSpecies = {
    id: 1,
    name: 'bulbasaur',
    evolution_chain: {
      url: 'https://pokeapi.co/api/v2/evolution-chain/1/',
    },
    flavor_text_entries: [
      {
        flavor_text: 'A strange seed was planted on its back at birth.',
        language: { name: 'en', url: '' },
        version: { name: 'red', url: '' },
      },
    ],
    genera: [
      { genus: 'Seed Pokémon', language: { name: 'en', url: '' } },
    ],
    habitat: null,
    is_legendary: false,
    is_mythical: false,
  };

  const mockEvolutionChain: EvolutionChain = {
    id: 1,
    chain: {
      species: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
      evolves_to: [
        {
          species: { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon-species/2/' },
          evolves_to: [
            {
              species: { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon-species/3/' },
              evolves_to: [],
            },
          ],
        },
      ],
    },
  };

  const mockType: Type = {
    id: 12,
    name: 'grass',
    pokemon: [
      { pokemon: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' } },
      { pokemon: { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' } },
    ],
    damage_relations: {
      double_damage_from: [],
      double_damage_to: [],
      half_damage_from: [],
      half_damage_to: [],
      no_damage_from: [],
      no_damage_to: [],
    },
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Reset AsyncStorage
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    
    // Reset store state
    usePokemonStore.setState({
      pokemonList: [],
      isLoading: false,
      isLoadingMore: false,
      error: null,
      hasMore: true,
      offset: 0,
      limit: 20,
      searchQuery: '',
      searchResults: [],
      isSearching: false,
      searchError: null,
      searchSuggestions: [],
      currentPokemon: null,
      currentSpecies: null,
      currentEvolutionChain: null,
      isLoadingDetail: false,
      detailError: null,
      favorites: [],
      selectedType: null,
      availableTypes: [],
    });
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      expect(result.current.pokemonList).toEqual([]);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.hasMore).toBe(true);
      expect(result.current.offset).toBe(0);
      expect(result.current.limit).toBe(20);
      expect(result.current.favorites).toEqual([]);
      expect(result.current.selectedType).toBe(null);
    });
  });

  describe('loadPokemonList', () => {
    it('should load pokemon list successfully', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        ],
        next: 'https://pokeapi.co/api/v2/pokemon?offset=20&limit=20',
      });
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadPokemonList();
      });
      
      expect(result.current.pokemonList).toHaveLength(1);
      expect(result.current.pokemonList[0]).toEqual(mockPokemon);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.hasMore).toBe(true);
      expect(result.current.offset).toBe(20);
    });

    it('should handle errors when loading pokemon list', async () => {
      const errorMessage = 'Network error';
      (pokemonApi.getPokemonList as jest.Mock).mockRejectedValue(new Error(errorMessage));
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadPokemonList();
      });
      
      expect(result.current.error).toBe(errorMessage);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.pokemonList).toEqual([]);
    });

    it('should refresh pokemon list when refresh is true', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        ],
        next: 'https://pokeapi.co/api/v2/pokemon?offset=20&limit=20',
      });
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Set some initial state
      act(() => {
        usePokemonStore.setState({ 
          pokemonList: [mockPokemon2], 
          offset: 40 
        });
      });
      
      await act(async () => {
        await result.current.loadPokemonList(true);
      });
      
      expect(result.current.pokemonList).toHaveLength(1);
      expect(result.current.pokemonList[0]).toEqual(mockPokemon);
      expect(result.current.offset).toBe(20);
    });

    it('should not load if already loading', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [{ name: 'bulbasaur', url: '' }],
        next: null,
      });
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Set loading state
      act(() => {
        usePokemonStore.setState({ isLoading: true });
      });
      
      await act(async () => {
        await result.current.loadPokemonList();
      });
      
      // Should not have called API
      expect(pokemonApi.getPokemonList).not.toHaveBeenCalled();
    });

    it('should load pokemon by type when selectedType is set', async () => {
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Set selected type
      act(() => {
        usePokemonStore.setState({ selectedType: 'grass' });
      });
      
      await act(async () => {
        await result.current.loadPokemonList();
      });
      
      expect(pokemonApi.getType).toHaveBeenCalledWith('grass');
      expect(result.current.pokemonList).toHaveLength(2);
    });
  });

  describe('loadMore', () => {
    it('should load more pokemon when hasMore is true', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [{ name: 'bulbasaur', url: '' }],
        next: 'next-url',
      });
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Set initial state with hasMore true
      act(() => {
        usePokemonStore.setState({ hasMore: true });
      });
      
      await act(async () => {
        await result.current.loadMore();
      });
      
      expect(result.current.isLoadingMore).toBe(false);
    });

    it('should not load more when hasMore is false', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        usePokemonStore.setState({ hasMore: false });
      });
      
      await act(async () => {
        await result.current.loadMore();
      });
      
      expect(pokemonApi.getPokemonList).not.toHaveBeenCalled();
    });

    it('should not load more when already loading more', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        usePokemonStore.setState({ isLoadingMore: true });
      });
      
      await act(async () => {
        await result.current.loadMore();
      });
      
      expect(pokemonApi.getPokemonList).not.toHaveBeenCalled();
    });
  });

  describe('searchPokemon', () => {
    it('should search pokemon successfully', async () => {
      (pokemonApi.searchPokemonAdvanced as jest.Mock).mockResolvedValue([mockPokemon]);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.searchPokemon('bulba');
      });
      
      expect(result.current.searchResults).toEqual([mockPokemon]);
      expect(result.current.searchQuery).toBe('bulba');
      expect(result.current.isSearching).toBe(false);
      expect(result.current.searchError).toBe(null);
    });

    it('should handle search errors', async () => {
      const errorMessage = 'Search failed';
      (pokemonApi.searchPokemonAdvanced as jest.Mock).mockRejectedValue(new Error(errorMessage));
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.searchPokemon('test');
      });
      
      expect(result.current.searchError).toBe(errorMessage);
      expect(result.current.isSearching).toBe(false);
    });

    it('should clear results when search query is empty', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.searchPokemon('');
      });
      
      expect(result.current.searchResults).toEqual([]);
      expect(result.current.isSearching).toBe(false);
      expect(pokemonApi.searchPokemonAdvanced).not.toHaveBeenCalled();
    });

    it('should trim whitespace from query', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.searchPokemon('   ');
      });
      
      expect(result.current.searchResults).toEqual([]);
      expect(pokemonApi.searchPokemonAdvanced).not.toHaveBeenCalled();
    });
  });

  describe('loadPokemonDetail', () => {
    it('should load pokemon details successfully', async () => {
      (pokemonApi.getPokemonSpecies as jest.Mock).mockResolvedValue(mockSpecies);
      (pokemonApi.getEvolutionChain as jest.Mock).mockResolvedValue(mockEvolutionChain);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadPokemonDetail(mockPokemon);
      });
      
      expect(result.current.currentPokemon).toEqual(mockPokemon);
      expect(result.current.currentSpecies).toEqual(mockSpecies);
      expect(result.current.currentEvolutionChain).toEqual(mockEvolutionChain);
      expect(result.current.isLoadingDetail).toBe(false);
      expect(result.current.detailError).toBe(null);
    });

    it('should handle errors when loading details', async () => {
      const errorMessage = 'Failed to load details';
      (pokemonApi.getPokemonSpecies as jest.Mock).mockRejectedValue(new Error(errorMessage));
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadPokemonDetail(mockPokemon);
      });
      
      expect(result.current.detailError).toBe(errorMessage);
      expect(result.current.isLoadingDetail).toBe(false);
    });

    it('should handle species without evolution chain', async () => {
      const speciesWithoutEvolution = { ...mockSpecies, evolution_chain: null };
      (pokemonApi.getPokemonSpecies as jest.Mock).mockResolvedValue(speciesWithoutEvolution);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadPokemonDetail(mockPokemon);
      });
      
      expect(result.current.currentSpecies).toEqual(speciesWithoutEvolution);
      expect(result.current.currentEvolutionChain).toBe(null);
      expect(pokemonApi.getEvolutionChain).not.toHaveBeenCalled();
    });
  });

  describe('toggleFavorite', () => {
    it('should add pokemon to favorites', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        result.current.toggleFavorite(1);
      });
      
      expect(result.current.favorites).toEqual([1]);
    });

    it('should remove pokemon from favorites', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      // Add to favorites first
      act(() => {
        result.current.toggleFavorite(1);
      });
      
      expect(result.current.favorites).toEqual([1]);
      
      // Remove from favorites
      act(() => {
        result.current.toggleFavorite(1);
      });
      
      expect(result.current.favorites).toEqual([]);
    });

    it('should handle multiple favorites', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        result.current.toggleFavorite(1);
        result.current.toggleFavorite(2);
        result.current.toggleFavorite(3);
      });
      
      expect(result.current.favorites).toEqual([1, 2, 3]);
      
      act(() => {
        result.current.toggleFavorite(2);
      });
      
      expect(result.current.favorites).toEqual([1, 3]);
    });
  });

  describe('setSelectedType', () => {
    it('should set selected type and reload list', async () => {
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        result.current.setSelectedType('grass');
      });
      
      await waitFor(() => {
        expect(result.current.selectedType).toBe('grass');
        expect(result.current.pokemonList).toHaveLength(2);
        expect(result.current.offset).toBe(20);
      });
    });

    it('should clear type filter when set to null', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [{ name: 'bulbasaur', url: '' }],
        next: null,
      });
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        result.current.setSelectedType(null);
      });
      
      await waitFor(() => {
        expect(result.current.selectedType).toBe(null);
      });
    });

    it('should reset offset and pokemonList when changing type', async () => {
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Set initial state
      act(() => {
        usePokemonStore.setState({ 
          pokemonList: [mockPokemon2], 
          offset: 40 
        });
      });
      
      await act(async () => {
        result.current.setSelectedType('grass');
      });
      
      await waitFor(() => {
        expect(result.current.offset).toBe(20);
        expect(result.current.hasMore).toBe(true);
      });
    });
  });

  describe('loadTypes', () => {
    it('should load all types successfully', async () => {
      (pokemonApi.getAllTypes as jest.Mock).mockResolvedValue({
        results: [
          { name: 'grass', url: '' },
          { name: 'fire', url: '' },
          { name: 'unknown', url: '' },
        ],
      });
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadTypes();
      });
      
      expect(result.current.availableTypes).toHaveLength(2);
      expect(pokemonApi.getType).toHaveBeenCalledWith('grass');
      expect(pokemonApi.getType).toHaveBeenCalledWith('fire');
      expect(pokemonApi.getType).not.toHaveBeenCalledWith('unknown');
    });

    it('should filter out shadow type', async () => {
      (pokemonApi.getAllTypes as jest.Mock).mockResolvedValue({
        results: [
          { name: 'grass', url: '' },
          { name: 'shadow', url: '' },
        ],
      });
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadTypes();
      });
      
      expect(pokemonApi.getType).toHaveBeenCalledWith('grass');
      expect(pokemonApi.getType).not.toHaveBeenCalledWith('shadow');
    });

    it('should handle errors when loading types', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (pokemonApi.getAllTypes as jest.Mock).mockRejectedValue(new Error('Failed to load'));
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.loadTypes();
      });
      
      expect(consoleSpy).toHaveBeenCalled();
      expect(result.current.availableTypes).toEqual([]);
      
      consoleSpy.mockRestore();
    });
  });

  describe('getSuggestions', () => {
    it('should get suggestions successfully', async () => {
      (pokemonApi.getPokemonSuggestions as jest.Mock).mockResolvedValue([
        'bulbasaur',
        'bulbasaur-mega',
      ]);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.getSuggestions('bulba');
      });
      
      expect(result.current.searchSuggestions).toEqual(['bulbasaur', 'bulbasaur-mega']);
    });

    it('should clear suggestions when query is empty', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.getSuggestions('');
      });
      
      expect(result.current.searchSuggestions).toEqual([]);
      expect(pokemonApi.getPokemonSuggestions).not.toHaveBeenCalled();
    });

    it('should handle errors when getting suggestions', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (pokemonApi.getPokemonSuggestions as jest.Mock).mockRejectedValue(new Error('Failed'));
      
      const { result } = renderHook(() => usePokemonStore());
      
      await act(async () => {
        await result.current.getSuggestions('test');
      });
      
      expect(result.current.searchSuggestions).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe('clearSearch', () => {
    it('should clear all search state', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      // Set search state
      act(() => {
        usePokemonStore.setState({
          searchQuery: 'test',
          searchResults: [mockPokemon],
          searchError: 'error',
          searchSuggestions: ['suggestion'],
        });
      });
      
      act(() => {
        result.current.clearSearch();
      });
      
      expect(result.current.searchQuery).toBe('');
      expect(result.current.searchResults).toEqual([]);
      expect(result.current.searchError).toBe(null);
      expect(result.current.searchSuggestions).toEqual([]);
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        usePokemonStore.setState({ error: 'test error' });
      });
      
      act(() => {
        result.current.clearError();
      });
      
      expect(result.current.error).toBe(null);
    });
  });

  describe('clearDetailError', () => {
    it('should clear detail error state', () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        usePokemonStore.setState({ detailError: 'test error' });
      });
      
      act(() => {
        result.current.clearDetailError();
      });
      
      expect(result.current.detailError).toBe(null);
    });
  });

  describe('Persistence', () => {
    it('should persist favorites and selectedType', async () => {
      const { result } = renderHook(() => usePokemonStore());
      
      act(() => {
        result.current.toggleFavorite(1);
        usePokemonStore.setState({ selectedType: 'grass' });
      });
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });

    it('should load persisted data from AsyncStorage', async () => {
      const persistedData = JSON.stringify({
        state: { 
          favorites: [1, 2, 3], 
          selectedType: 'fire' 
        },
        version: 0,
      });
      
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(persistedData);
      
      const { result } = renderHook(() => usePokemonStore());
      
      await waitFor(() => {
        expect(result.current.favorites).toEqual([1, 2, 3]);
        expect(result.current.selectedType).toBe('fire');
      });
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete pokemon browsing workflow', async () => {
      (pokemonApi.getPokemonList as jest.Mock).mockResolvedValue({
        results: [{ name: 'bulbasaur', url: '' }],
        next: 'next-url',
      });
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      (pokemonApi.getPokemonSpecies as jest.Mock).mockResolvedValue(mockSpecies);
      (pokemonApi.getEvolutionChain as jest.Mock).mockResolvedValue(mockEvolutionChain);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Load list
      await act(async () => {
        await result.current.loadPokemonList();
      });
      
      expect(result.current.pokemonList).toHaveLength(1);
      
      // Add to favorites
      act(() => {
        result.current.toggleFavorite(1);
      });
      
      expect(result.current.favorites).toEqual([1]);
      
      // Load details
      await act(async () => {
        await result.current.loadPokemonDetail(mockPokemon);
      });
      
      expect(result.current.currentPokemon).toEqual(mockPokemon);
      expect(result.current.currentSpecies).toEqual(mockSpecies);
    });

    it('should handle type filtering workflow', async () => {
      (pokemonApi.getAllTypes as jest.Mock).mockResolvedValue({
        results: [{ name: 'grass', url: '' }],
      });
      (pokemonApi.getType as jest.Mock).mockResolvedValue(mockType);
      (pokemonApi.getPokemon as jest.Mock).mockResolvedValue(mockPokemon);
      
      const { result } = renderHook(() => usePokemonStore());
      
      // Load types
      await act(async () => {
        await result.current.loadTypes();
      });
      
      expect(result.current.availableTypes).toHaveLength(1);
      
      // Filter by type
      await act(async () => {
        result.current.setSelectedType('grass');
      });
      
      await waitFor(() => {
        expect(result.current.selectedType).toBe('grass');
        expect(result.current.pokemonList.length).toBeGreaterThan(0);
      });
    });
  });
});
