import { create } from 'zustand';

export const useUIStore = create((set) => ({
  activeTab: 'tasks', // 'tasks' | 'upcoming' | 'analytics'
  searchQuery: '',
  selectedPriority: '', // 'low' | 'medium' | 'high' | 'urgent' | ''
  selectedLabelId: '', // label ID or ''
  isCreateModalOpen: false,
  isEditModalOpen: false,
  activeTaskForEdit: null,
  isNotificationsTrayOpen: false,
  isCreateLabelModalOpen: false,

  setActiveTab: (activeTab) => set({ activeTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedPriority: (selectedPriority) => set({ selectedPriority }),
  setSelectedLabelId: (selectedLabelId) => set({ selectedLabelId }),
  
  setCreateModalOpen: (isOpen) => set({ isCreateModalOpen: isOpen }),
  setEditModalOpen: (isOpen, task = null) => 
    set({ isEditModalOpen: isOpen, activeTaskForEdit: task }),
    
  setNotificationsTrayOpen: (isOpen) => set({ isNotificationsTrayOpen: isOpen }),
  setCreateLabelModalOpen: (isOpen) => set({ isCreateLabelModalOpen: isOpen }),

  resetFilters: () => set({ searchQuery: '', selectedPriority: '', selectedLabelId: '' }),
}));
