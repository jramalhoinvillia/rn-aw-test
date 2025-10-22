import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pokemon } from '../types';

export const MAX_TEAM_SIZE = 6;

export interface TeamMember {
  pokemon: Pokemon;
  nickname?: string;
  position: number;
}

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

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      team: [],

      addToTeam: (pokemon: Pokemon, nickname?: string) => {
        const state = get();

        if (state.team.length >= MAX_TEAM_SIZE) {
          return false;
        }

        if (state.team.some(member => member.pokemon.id === pokemon.id)) {
          return false;
        }

        const position = state.team.length;
        const newMember: TeamMember = {
          pokemon,
          nickname,
          position,
        };

        set({ team: [...state.team, newMember] });
        return true;
      },

      removeFromTeam: (pokemonId: number) => {
        const state = get();
        const updatedTeam = state.team
          .filter(member => member.pokemon.id !== pokemonId)
          .map((member, index) => ({ ...member, position: index }));

        set({ team: updatedTeam });
      },

      updateNickname: (pokemonId: number, nickname: string) => {
        const state = get();
        const updatedTeam = state.team.map(member =>
          member.pokemon.id === pokemonId ? { ...member, nickname } : member,
        );

        set({ team: updatedTeam });
      },

      reorderTeam: (fromPosition: number, toPosition: number) => {
        const state = get();
        const team = [...state.team];

        const [removed] = team.splice(fromPosition, 1);
        team.splice(toPosition, 0, removed);

        const updatedTeam = team.map((member, index) => ({
          ...member,
          position: index,
        }));

        set({ team: updatedTeam });
      },

      clearTeam: () => {
        set({ team: [] });
      },

      isInTeam: (pokemonId: number) => {
        return get().team.some(member => member.pokemon.id === pokemonId);
      },

      isFull: () => {
        return get().team.length >= MAX_TEAM_SIZE;
      },

      getTeamSize: () => {
        return get().team.length;
      },
    }),
    {
      name: 'pokemon-team-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
