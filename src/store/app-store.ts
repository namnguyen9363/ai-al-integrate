import { create } from "zustand";
import type {
  AdobeProperty,
  AdobeLibrary,
  AdobeRule,
  RuleDetail,
  RuleValidationReport,
  BulkValidationReport,
} from "@/lib/types";
import type { Checklist, ChecklistItem } from "@/lib/db/schema";

interface ChecklistWithItems extends Checklist {
  items: ChecklistItem[];
}

interface AppState {
  // Adobe data
  companies: Array<{ id: string; name: string }>;
  properties: AdobeProperty[];
  libraries: AdobeLibrary[];
  rules: AdobeRule[];
  ruleDetails: Record<string, RuleDetail>;

  // Selection state
  selectedCompanyId: string | null;
  selectedPropertyId: string | null;
  selectedLibraryId: string | null;
  selectedRuleIds: string[];
  selectedChecklistId: string | null;

  // Checklists
  checklists: Checklist[];
  currentChecklist: ChecklistWithItems | null;

  // Validation
  validationReports: RuleValidationReport[];
  bulkReport: BulkValidationReport | null;
  isValidating: boolean;

  // Loading states
  loadingCompanies: boolean;
  loadingProperties: boolean;
  loadingLibraries: boolean;
  loadingRules: boolean;
  loadingChecklists: boolean;

  // Actions - Adobe
  fetchCompanies: () => Promise<void>;
  fetchProperties: (companyId: string, query?: string) => Promise<void>;
  fetchLibraries: (propertyId: string) => Promise<void>;
  fetchRules: (libraryId: string) => Promise<void>;
  fetchRuleDetails: (ruleId: string) => Promise<RuleDetail>;

  // Actions - Selection
  setSelectedCompany: (id: string | null) => void;
  setSelectedProperty: (id: string | null) => void;
  setSelectedLibrary: (id: string | null) => void;
  toggleRuleSelection: (ruleId: string) => void;
  selectAllRules: () => void;
  clearRuleSelection: () => void;
  setSelectedChecklist: (id: string | null) => void;

  // Actions - Checklists
  fetchChecklists: () => Promise<void>;
  fetchChecklist: (id: string) => Promise<void>;
  createChecklist: (name: string, description?: string) => Promise<void>;
  deleteChecklist: (id: string) => Promise<void>;
  addChecklistItem: (
    checklistId: string,
    item: {
      category: string;
      description: string;
      aiPrompt: string;
      severity?: string;
      order?: number;
    }
  ) => Promise<void>;
  updateChecklistItem: (
    checklistId: string,
    itemId: string,
    updates: Partial<ChecklistItem>
  ) => Promise<void>;
  deleteChecklistItem: (checklistId: string, itemId: string) => Promise<void>;

  // Actions - Validation
  validateSingleRule: (
    ruleId: string,
    checklistId: string
  ) => Promise<void>;
  validateBulkRules: (
    ruleIds: string[],
    checklistId: string,
    checklistName: string
  ) => Promise<void>;
  clearValidation: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  companies: [],
  properties: [],
  libraries: [],
  rules: [],
  ruleDetails: {},
  selectedCompanyId: null,
  selectedPropertyId: null,
  selectedLibraryId: null,
  selectedRuleIds: [],
  selectedChecklistId: null,
  checklists: [],
  currentChecklist: null,
  validationReports: [],
  bulkReport: null,
  isValidating: false,
  loadingCompanies: false,
  loadingProperties: false,
  loadingLibraries: false,
  loadingRules: false,
  loadingChecklists: false,

  // Adobe actions
  fetchCompanies: async () => {
    set({ loadingCompanies: true });
    try {
      const res = await fetch("/api/companies");
      const json = await res.json();
      set({ companies: json.data ?? [] });
    } finally {
      set({ loadingCompanies: false });
    }
  },

  fetchProperties: async (companyId, query) => {
    set({ loadingProperties: true, properties: [] });
    try {
      const q = query ? `?q=${encodeURIComponent(query)}` : "";
      const res = await fetch(`/api/properties/${companyId}${q}`);
      const json = await res.json();
      set({ properties: json.data ?? [] });
    } finally {
      set({ loadingProperties: false });
    }
  },

  fetchLibraries: async (propertyId) => {
    set({ loadingLibraries: true, libraries: [] });
    try {
      const res = await fetch(`/api/libraries/${propertyId}`);
      const json = await res.json();
      set({ libraries: json.data ?? [] });
    } finally {
      set({ loadingLibraries: false });
    }
  },

  fetchRules: async (libraryId) => {
    set({ loadingRules: true, rules: [] });
    try {
      const res = await fetch(`/api/rules/${libraryId}`);
      const json = await res.json();
      set({ rules: json.data ?? [] });
    } finally {
      set({ loadingRules: false });
    }
  },

  fetchRuleDetails: async (ruleId) => {
    const existing = get().ruleDetails[ruleId];
    if (existing) return existing;

    const res = await fetch(`/api/rule-details/${ruleId}`);
    const json = await res.json();
    const detail = json.data as RuleDetail;
    set((state) => ({
      ruleDetails: { ...state.ruleDetails, [ruleId]: detail },
    }));
    return detail;
  },

  // Selection actions
  setSelectedCompany: (id) =>
    set({
      selectedCompanyId: id,
      selectedPropertyId: null,
      selectedLibraryId: null,
      properties: [],
      libraries: [],
      rules: [],
      selectedRuleIds: [],
    }),

  setSelectedProperty: (id) =>
    set({
      selectedPropertyId: id,
      selectedLibraryId: null,
      libraries: [],
      rules: [],
      selectedRuleIds: [],
    }),

  setSelectedLibrary: (id) =>
    set({ selectedLibraryId: id, rules: [], selectedRuleIds: [] }),

  toggleRuleSelection: (ruleId) =>
    set((state) => ({
      selectedRuleIds: state.selectedRuleIds.includes(ruleId)
        ? state.selectedRuleIds.filter((id) => id !== ruleId)
        : [...state.selectedRuleIds, ruleId],
    })),

  selectAllRules: () =>
    set((state) => ({
      selectedRuleIds: state.rules.map((r) => r.id),
    })),

  clearRuleSelection: () => set({ selectedRuleIds: [] }),

  setSelectedChecklist: (id) => set({ selectedChecklistId: id }),

  // Checklist actions
  fetchChecklists: async () => {
    set({ loadingChecklists: true });
    try {
      const res = await fetch("/api/checklists");
      const json = await res.json();
      set({ checklists: json.data ?? [] });
    } finally {
      set({ loadingChecklists: false });
    }
  },

  fetchChecklist: async (id) => {
    const res = await fetch(`/api/checklists/${id}`);
    const json = await res.json();
    set({ currentChecklist: json.data ?? null });
  },

  createChecklist: async (name, description) => {
    await fetch("/api/checklists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    await get().fetchChecklists();
  },

  deleteChecklist: async (id) => {
    await fetch(`/api/checklists/${id}`, { method: "DELETE" });
    set((state) => ({
      checklists: state.checklists.filter((c) => c.id !== id),
      currentChecklist:
        state.currentChecklist?.id === id ? null : state.currentChecklist,
    }));
  },

  addChecklistItem: async (checklistId, item) => {
    await fetch(`/api/checklists/${checklistId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    await get().fetchChecklist(checklistId);
  },

  updateChecklistItem: async (checklistId, itemId, updates) => {
    await fetch(`/api/checklists/${checklistId}/items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    await get().fetchChecklist(checklistId);
  },

  deleteChecklistItem: async (checklistId, itemId) => {
    await fetch(`/api/checklists/${checklistId}/items/${itemId}`, {
      method: "DELETE",
    });
    await get().fetchChecklist(checklistId);
  },

  // Validation actions
  validateSingleRule: async (ruleId, checklistId) => {
    set({ isValidating: true });
    try {
      const res = await fetch("/api/validate/single", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruleId, checklistId }),
      });
      const json = await res.json();
      if (json.data) {
        set({ validationReports: [json.data] });
      }
    } finally {
      set({ isValidating: false });
    }
  },

  validateBulkRules: async (ruleIds, checklistId, checklistName) => {
    set({ isValidating: true });
    try {
      const res = await fetch("/api/validate/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruleIds, checklistId, checklistName }),
      });
      const json = await res.json();
      if (json.data) {
        set({
          bulkReport: json.data,
          validationReports: json.data.reports,
        });
      }
    } finally {
      set({ isValidating: false });
    }
  },

  clearValidation: () =>
    set({ validationReports: [], bulkReport: null }),
}));
