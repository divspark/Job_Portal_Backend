// Create Dropdown Request
export interface CreateDropdownRequest {
    dropdownId: string;
    name: string;
    description?: string;
    category: string;
    values?: Array<{
        value: string;
        label: string;
        description?: string;
        metadata?: Record<string, any>;
    }>;
}

// Update Dropdown Request
export interface UpdateDropdownRequest {
    name?: string;
    description?: string;
    category?: string;
    isActive?: boolean;
}

// Add Value Request
export interface AddValueRequest {
    value: string;
    label: string;
    description?: string;
    metadata?: Record<string, any>;
    sortOrder?: number;
}

// Update Value Request
export interface UpdateValueRequest {
    value: string; // The value to update
    newValue?: string; // New value string
    label?: string;
    description?: string;
    metadata?: Record<string, any>;
    sortOrder?: number;
}

// Remove Value Request
export interface RemoveValueRequest {
    value: string;
}

// Toggle Value Status Request
export interface ToggleValueStatusRequest {
    value: string;
}

// Reorder Values Request
export interface ReorderValuesRequest {
    valueOrders: Array<{
        value: string;
        sortOrder: number;
    }>;
}

// Dropdown List Request
export interface DropdownListRequest {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    isActive?: boolean;
    isSystem?: boolean;
    sortBy?: 'name' | 'category' | 'createdAt' | 'updatedAt';
    sortOrder?: 'asc' | 'desc';
}

// Values List Request
export interface ValuesListRequest {
    dropdownId: string;
    activeOnly?: boolean;
    search?: string;
    sortBy?: 'value' | 'label' | 'sortOrder';
    sortOrder?: 'asc' | 'desc';
}

// Bulk Operations Request
export interface BulkAddValuesRequest {
    dropdownId: string;
    values: Array<{
        value: string;
        label: string;
        description?: string;
        metadata?: Record<string, any>;
        sortOrder?: number;
    }>;
}

export interface BulkUpdateValuesRequest {
    dropdownId: string;
    updates: Array<{
        value: string;
        updateData: Partial<{
            newValue: string;
            label: string;
            description: string;
            metadata: Record<string, any>;
            sortOrder: number;
            isActive: boolean;
        }>;
    }>;
}

export interface BulkDeleteValuesRequest {
    dropdownId: string;
    values: string[];
}
