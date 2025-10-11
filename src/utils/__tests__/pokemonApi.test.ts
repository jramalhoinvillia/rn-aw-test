/**
 * @jest-environment node
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { pokemonApi, extractIdFromUrl } from '../pokemonApi';

// Mock fetch
global.fetch = jest.fn();

describe('pokemonApi', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    AsyncStorage.clear();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('extractIdFromUrl', () => {
    it('should extract ID from a valid Pokemon URL', () => {
      expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25);
      expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/1/')).toBe(1);
      expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/151/')).toBe(151);
    });

    it('should return 0 for invalid URLs', () => {
      expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/')).toBe(0);
      expect(extractIdFromUrl('invalid-url')).toBe(0);
      expect(extractIdFromUrl('')).toBe(0);
    });
  });

  describe('getPokemonList', () => {
    it('should fetch Pokemon list with default parameters', async () => {
      const mockResponse = {
        count: 1010,
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await pokemonApi.getPokemonList();

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon?offset=0&limit=20',
        expect.any(Object)
      );
      expect(result).toEqual(mockResponse);
    });

    it('should fetch Pokemon list with custom parameters', async () => {
      const mockResponse = {
        count: 1010,
        results: [
          { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon/4/' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await pokemonApi.getPokemonList(20, 10);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon?offset=20&limit=10',
        expect.any(Object)
      );
      expect(result).toEqual(mockResponse);
    });

    it('should use cached data when available and valid', async () => {
      const mockResponse = {
        count: 1010,
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        ],
      };

      // First call - should fetch from API
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      await pokemonApi.getPokemonList();
      expect(global.fetch).toHaveBeenCalledTimes(1);

      // Second call - should use cache
      const result = await pokemonApi.getPokemonList();
      expect(global.fetch).toHaveBeenCalledTimes(1); // Still 1, didn't fetch again
      expect(result).toEqual(mockResponse);
    });

    it('should throw error on failed fetch', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(pokemonApi.getPokemonList()).rejects.toThrow();
    });

    it('should throw error on network failure', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(pokemonApi.getPokemonList()).rejects.toThrow();
    });
  });

  describe('getPokemon', () => {
    it('should fetch Pokemon by ID', async () => {
      const mockPokemon = {
        id: 25,
        name: 'pikachu',
        types: [{ slot: 1, type: { name: 'electric', url: '' } }],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getPokemon(25);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon/25',
        expect.any(Object)
      );
      expect(result).toEqual(mockPokemon);
    });

    it('should fetch Pokemon by name', async () => {
      const mockPokemon = {
        id: 25,
        name: 'pikachu',
        types: [{ slot: 1, type: { name: 'electric', url: '' } }],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getPokemon('pikachu');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon/pikachu',
        expect.any(Object)
      );
      expect(result).toEqual(mockPokemon);
    });

    it('should use cached Pokemon data', async () => {
      const mockPokemon = {
        id: 25,
        name: 'pikachu',
        types: [{ slot: 1, type: { name: 'electric', url: '' } }],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      await pokemonApi.getPokemon(25);
      const result = await pokemonApi.getPokemon(25);

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockPokemon);
    });
  });

  describe('getPokemonBatch', () => {
    it('should fetch multiple Pokemon', async () => {
      const mockPokemon1 = { id: 1, name: 'bulbasaur' };
      const mockPokemon2 = { id: 2, name: 'ivysaur' };
      const mockPokemon3 = { id: 3, name: 'venusaur' };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon1,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon2,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon3,
        });

      const result = await pokemonApi.getPokemonBatch([1, 2, 3]);

      expect(result).toEqual([mockPokemon1, mockPokemon2, mockPokemon3]);
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('should handle empty array', async () => {
      const result = await pokemonApi.getPokemonBatch([]);
      expect(result).toEqual([]);
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('searchPokemon', () => {
    it('should find Pokemon by name', async () => {
      const mockPokemon = { id: 25, name: 'pikachu' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.searchPokemon('Pikachu');

      expect(result).toEqual(mockPokemon);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon/pikachu',
        expect.any(Object)
      );
    });

    it('should return null when Pokemon not found', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      const result = await pokemonApi.searchPokemon('nonexistent');

      expect(result).toBeNull();
    });

    it('should normalize Pokemon name to lowercase', async () => {
      const mockPokemon = { id: 25, name: 'pikachu' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      await pokemonApi.searchPokemon('PIKACHU');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/pikachu'),
        expect.any(Object)
      );
    });
  });

  describe('getPokemonSpecies', () => {
    it('should fetch species by ID', async () => {
      const mockSpecies = { id: 25, name: 'pikachu', flavor_text_entries: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSpecies,
      });

      const result = await pokemonApi.getPokemonSpecies(25);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon-species/25',
        expect.any(Object)
      );
      expect(result).toEqual(mockSpecies);
    });

    it('should fetch species by name', async () => {
      const mockSpecies = { id: 25, name: 'pikachu', flavor_text_entries: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSpecies,
      });

      const result = await pokemonApi.getPokemonSpecies('pikachu');

      expect(result).toEqual(mockSpecies);
    });
  });

  describe('getEvolutionChain', () => {
    it('should fetch evolution chain', async () => {
      const mockChain = {
        id: 1,
        chain: {
          species: { name: 'bulbasaur', url: '' },
          evolves_to: [],
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockChain,
      });

      const result = await pokemonApi.getEvolutionChain(1);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/evolution-chain/1',
        expect.any(Object)
      );
      expect(result).toEqual(mockChain);
    });
  });

  describe('getType', () => {
    it('should fetch type by ID', async () => {
      const mockType = { id: 10, name: 'fire', pokemon: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockType,
      });

      const result = await pokemonApi.getType(10);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/type/10',
        expect.any(Object)
      );
      expect(result).toEqual(mockType);
    });

    it('should fetch type by name', async () => {
      const mockType = { id: 10, name: 'fire', pokemon: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockType,
      });

      const result = await pokemonApi.getType('fire');

      expect(result).toEqual(mockType);
    });
  });

  describe('getAbility', () => {
    it('should fetch ability by ID', async () => {
      const mockAbility = { id: 1, name: 'overgrow', effect_entries: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockAbility,
      });

      const result = await pokemonApi.getAbility(1);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/ability/1',
        expect.any(Object)
      );
      expect(result).toEqual(mockAbility);
    });

    it('should fetch ability by name', async () => {
      const mockAbility = { id: 1, name: 'overgrow', effect_entries: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockAbility,
      });

      const result = await pokemonApi.getAbility('overgrow');

      expect(result).toEqual(mockAbility);
    });
  });

  describe('getAllTypes', () => {
    it('should fetch all Pokemon types', async () => {
      const mockTypes = {
        count: 18,
        results: [
          { name: 'normal', url: 'https://pokeapi.co/api/v2/type/1/' },
          { name: 'fighting', url: 'https://pokeapi.co/api/v2/type/2/' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockTypes,
      });

      const result = await pokemonApi.getAllTypes();

      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/type',
        expect.any(Object)
      );
      expect(result).toEqual(mockTypes);
    });
  });

  describe('getPokemonByType', () => {
    it('should fetch Pokemon by type', async () => {
      const mockType = { id: 10, name: 'fire', pokemon: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockType,
      });

      const result = await pokemonApi.getPokemonByType('fire');

      expect(result).toEqual(mockType);
    });
  });

  describe('searchPokemonAdvanced', () => {
    it('should search Pokemon by name', async () => {
      const mockPokemon = { id: 25, name: 'pikachu', types: [] };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.searchPokemonAdvanced({ name: 'pikachu' });

      expect(result).toEqual([mockPokemon]);
    });

    it('should search Pokemon by ID range', async () => {
      const mockList = {
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
        ],
      };
      const mockPokemon1 = { id: 1, name: 'bulbasaur', types: [] };
      const mockPokemon2 = { id: 2, name: 'ivysaur', types: [] };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockList,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon1,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon2,
        });

      const result = await pokemonApi.searchPokemonAdvanced({ minId: 1, maxId: 2 });

      expect(result).toHaveLength(2);
    });

    it('should filter by type', async () => {
      const mockList = {
        results: [
          { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
        ],
      };
      const mockPokemon = {
        id: 25,
        name: 'pikachu',
        types: [{ slot: 1, type: { name: 'electric', url: '' } }],
      };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockList,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon,
        });

      const result = await pokemonApi.searchPokemonAdvanced({
        minId: 1,
        maxId: 50,
        type: 'electric',
      });

      expect(result).toEqual([mockPokemon]);
    });

    it('should filter out non-matching types', async () => {
      const mockList = {
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        ],
      };
      const mockPokemon = {
        id: 1,
        name: 'bulbasaur',
        types: [{ slot: 1, type: { name: 'grass', url: '' } }],
      };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockList,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockPokemon,
        });

      const result = await pokemonApi.searchPokemonAdvanced({
        minId: 1,
        maxId: 1,
        type: 'fire',
      });

      expect(result).toEqual([]);
    });

    it('should return empty array on error', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      const result = await pokemonApi.searchPokemonAdvanced({ name: 'test' });

      expect(result).toEqual([]);
    });
  });

  describe('getRandomPokemon', () => {
    it('should fetch random Pokemon', async () => {
      const mockPokemon = { id: 25, name: 'pikachu' };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getRandomPokemon(1);

      expect(result).toHaveLength(1);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should fetch multiple random Pokemon', async () => {
      const mockPokemon = { id: 1, name: 'bulbasaur' };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getRandomPokemon(3);

      expect(result).toHaveLength(3);
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });
  });

  describe('getPokemonSuggestions', () => {
    it('should return filtered suggestions', async () => {
      const mockList = {
        results: [
          { name: 'pikachu', url: '' },
          { name: 'pichu', url: '' },
          { name: 'raichu', url: '' },
          { name: 'bulbasaur', url: '' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockList,
      });

      const result = await pokemonApi.getPokemonSuggestions('pi', 10);

      expect(result).toEqual(['pikachu', 'pichu']);
    });

    it('should limit suggestions', async () => {
      const mockList = {
        results: [
          { name: 'pikachu', url: '' },
          { name: 'pichu', url: '' },
          { name: 'pidgey', url: '' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockList,
      });

      const result = await pokemonApi.getPokemonSuggestions('pi', 2);

      expect(result).toHaveLength(2);
    });

    it('should be case-insensitive', async () => {
      const mockList = {
        results: [
          { name: 'pikachu', url: '' },
          { name: 'bulbasaur', url: '' },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockList,
      });

      const result = await pokemonApi.getPokemonSuggestions('PIKA', 10);

      expect(result).toEqual(['pikachu']);
    });

    it('should return empty array on error', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      const result = await pokemonApi.getPokemonSuggestions('pi', 10);

      expect(result).toEqual([]);
    });
  });

  describe('clearCache', () => {
    it('should clear Pokemon cache', async () => {
      // Set some cache items
      await AsyncStorage.setItem('pokemon_api_test1', 'data1');
      await AsyncStorage.setItem('pokemon_api_test2', 'data2');
      await AsyncStorage.setItem('other_key', 'data3');

      await pokemonApi.clearCache();

      const allKeys = await AsyncStorage.getAllKeys();
      const pokemonKeys = allKeys.filter(key => key.startsWith('pokemon_api_'));

      expect(pokemonKeys).toHaveLength(0);
      expect(allKeys).toContain('other_key'); // Other keys should remain
    });

    it('should handle errors gracefully', async () => {
      jest.spyOn(AsyncStorage, 'getAllKeys').mockRejectedValueOnce(
        new Error('Storage error')
      );

      await expect(pokemonApi.clearCache()).resolves.not.toThrow();
    });
  });

  describe('getCacheInfo', () => {
    it('should return cache information', async () => {
      await AsyncStorage.setItem('pokemon_api_test1', 'data1');
      await AsyncStorage.setItem('pokemon_api_test2', 'data2');
      await AsyncStorage.setItem('other_key', 'data3');

      const result = await pokemonApi.getCacheInfo();

      expect(result.count).toBe(2);
      expect(result.keys).toContain('pokemon_api_test1');
      expect(result.keys).toContain('pokemon_api_test2');
      expect(result.keys).not.toContain('other_key');
    });

    it('should handle errors gracefully', async () => {
      jest.spyOn(AsyncStorage, 'getAllKeys').mockRejectedValueOnce(
        new Error('Storage error')
      );

      const result = await pokemonApi.getCacheInfo();

      expect(result).toEqual({ count: 0, keys: [] });
    });
  });

  describe('caching behavior', () => {
    it('should not use cache when cache is expired', async () => {
      const mockPokemon = { id: 25, name: 'pikachu' };

      // First call
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      await pokemonApi.getPokemon(25);

      // Manually expire the cache
      const cacheKey = 'pokemon_api_/pokemon/25';
      const cachedItem = await AsyncStorage.getItem(cacheKey);
      if (cachedItem) {
        const parsed = JSON.parse(cachedItem);
        parsed.timestamp = Date.now() - 1000 * 60 * 31; // 31 minutes ago (expired)
        await AsyncStorage.setItem(cacheKey, JSON.stringify(parsed));
      }

      // Second call - should fetch again
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      await pokemonApi.getPokemon(25);

      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should handle cache get errors gracefully', async () => {
      jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(
        new Error('Storage error')
      );

      const mockPokemon = { id: 25, name: 'pikachu' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getPokemon(25);

      expect(result).toEqual(mockPokemon);
    });

    it('should handle cache set errors gracefully', async () => {
      jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(
        new Error('Storage error')
      );

      const mockPokemon = { id: 25, name: 'pikachu' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockPokemon,
      });

      const result = await pokemonApi.getPokemon(25);

      expect(result).toEqual(mockPokemon);
    });
  });
});
