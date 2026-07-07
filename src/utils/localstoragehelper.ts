const STORAGE_KEY = 'ief_forms';

export interface IEFFormEntry {
    id: number;
    templateCode: string;
    templateName: string;
    evaluationType: string;
    panelRequirement: string;
    scoreAggregation: string;
    minimumScore: string;
    allowComments: string;
    attachFiles: string;
    selectedResult: string[];
    holdResult: string[];
    rejectedResult: string[];
    resultOverride: string;
    // QuestionBased fields
    ratingType?: string;
    predefinedScale?: string;
    ratingLevels?: { id: number; label: string }[];
    questions?: { id: number; text: string }[];
    // Both fields
    responseType?: string;
    evaluationWeightage?: boolean;
    competencyWeight?: string;
    questionWeight?: string;
    // Competency fields
    competencyRows?: {
        id: number;
        framework: string;
        code: string;
        name: string;
        rpl: string;
        apl: string;
    }[];
}

// Get all saved forms
export const getAllForms = (): IEFFormEntry[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

// Save a new form entry
export const saveToFormList = (
    formData: Omit<IEFFormEntry, 'id'>
): IEFFormEntry => {
    const existing = getAllForms();
    const newEntry: IEFFormEntry = { ...formData, id: Date.now() };
    existing.push(newEntry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    return newEntry;
};

// Update an existing form entry by id
export const updateFormById = (
    id: number,
    formData: Omit<IEFFormEntry, 'id'>
): void => {
    const existing = getAllForms();
    const updated = existing.map((f) =>
        f.id === id ? { ...formData, id } : f
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

// Delete a form by id
export const deleteFormById = (id: number): void => {
    const existing = getAllForms();
    const updated = existing.filter((f) => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

// Clear all forms
export const clearAllForms = (): void => {
    localStorage.removeItem(STORAGE_KEY);
};
