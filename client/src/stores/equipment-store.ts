import { create } from 'zustand';
import type { Equipment, EquipmentCategory, Location } from '@/types';

interface EquipmentState {
  equipment: Equipment[];
  categories: EquipmentCategory[];
  locations: Location[];
  selectedCategory: string | null;
  selectedLocation: string | null;
  selectedStatus: string | null;
  searchQuery: string;
  
  setEquipment: (equipment: Equipment[]) => void;
  setCategories: (categories: EquipmentCategory[]) => void;
  setLocations: (locations: Location[]) => void;
  setSelectedCategory: (categoryId: string | null) => void;
  setSelectedLocation: (locationId: string | null) => void;
  setSelectedStatus: (status: string | null) => void;
  setSearchQuery: (query: string) => void;
  updateEquipment: (id: string, updates: Partial<Equipment>) => void;
  addEquipment: (equipment: Equipment) => void;
  removeEquipment: (id: string) => void;
  clearFilters: () => void;
  
  getFilteredEquipment: () => Equipment[];
}

export const useEquipmentStore = create<EquipmentState>((set, get) => ({
  equipment: [],
  categories: [],
  locations: [],
  selectedCategory: null,
  selectedLocation: null,
  selectedStatus: null,
  searchQuery: '',
  
  setEquipment: (equipment) => set({ equipment }),
  setCategories: (categories) => set({ categories }),
  setLocations: (locations) => set({ locations }),
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  setSelectedLocation: (locationId) => set({ selectedLocation: locationId }),
  setSelectedStatus: (status) => set({ selectedStatus: status }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  updateEquipment: (id, updates) => {
    set(state => ({
      equipment: state.equipment.map(item =>
        item.id === id ? { ...item, ...updates } : item
      )
    }));
  },
  
  addEquipment: (newEquipment) => {
    set(state => ({
      equipment: [...state.equipment, newEquipment]
    }));
  },
  
  removeEquipment: (id) => {
    set(state => ({
      equipment: state.equipment.filter(item => item.id !== id)
    }));
  },
  
  clearFilters: () => {
    set({
      selectedCategory: null,
      selectedLocation: null,
      selectedStatus: null,
      searchQuery: '',
    });
  },
  
  getFilteredEquipment: () => {
    const {
      equipment,
      selectedCategory,
      selectedLocation,
      selectedStatus,
      searchQuery
    } = get();
    
    return equipment.filter(item => {
      // Category filter
      if (selectedCategory && item.categoryId !== selectedCategory) {
        return false;
      }
      
      // Location filter
      if (selectedLocation && item.locationId !== selectedLocation) {
        return false;
      }
      
      // Status filter
      if (selectedStatus && item.status !== selectedStatus) {
        return false;
      }
      
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(query) ||
          item.tag.toLowerCase().includes(query)
        );
      }
      
      return true;
    });
  },
}));
