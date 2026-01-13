import { DropdownValue, DropdownStats } from '../../Models/Dropdown';

// Create Dropdown Response
export interface CreateDropdownResponse {
    status: boolean;
    message: string;
    data: {
        dropdown: {
            _id: string;
            dropdownId: string;
            name: string;
            description?: string;
            category: string;
            values: DropdownValue[];
            isActive: boolean;
            isSystem: boolean;
            createdBy: string;
            version: number;
            createdAt: string;
            updatedAt: string;
        };
    };
}

// Update Dropdown Response
export interface UpdateDropdownResponse {
    status: boolean;
    message: string;
    data: {
        dropdown: {
            _id: string;
            dropdownId: string;
            name: string;
            description?: string;
            category: string;
            isActive: boolean;
            isSystem: boolean;
            updatedBy: string;
            version: number;
            updatedAt: string;
        };
    };
}

// Dropdown List Response
export interface DropdownListResponse {
    status: boolean;
    message: string;
    data: {
        dropdowns: Array<{
            _id: string;
            dropdownId: string;
            name: string;
            description?: string;
            category: string;
            activeValuesCount: number;
            totalValuesCount: number;
            isActive: boolean;
            isSystem: boolean;
            createdBy: string;
            version: number;
            createdAt: string;
            updatedAt: string;
        }>;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalDropdowns: number;
            limit: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    };
}

// Dropdown Details Response
export interface DropdownDetailsResponse {
    status: boolean;
    message: string;
    data: {
        dropdown: {
            _id: string;
            dropdownId: string;
            name: string;
            description?: string;
            category: string;
            values: DropdownValue[];
            activeValuesCount: number;
            totalValuesCount: number;
            isActive: boolean;
            isSystem: boolean;
            createdBy: string;
            updatedBy?: string;
            version: number;
            createdAt: string;
            updatedAt: string;
        };
    };
}

// Values List Response
export interface ValuesListResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        dropdownName: string;
        values: DropdownValue[];
        totalValues: number;
        activeValues: number;
    };
}

// Add Value Response
export interface AddValueResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        value: DropdownValue;
        totalValues: number;
    };
}

// Update Value Response
export interface UpdateValueResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        value: DropdownValue;
        version: number;
    };
}

// Remove Value Response
export interface RemoveValueResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        removedValue: string;
        remainingValues: number;
    };
}

// Toggle Value Status Response
export interface ToggleValueStatusResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        value: string;
        isActive: boolean;
    };
}

// Reorder Values Response
export interface ReorderValuesResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        reorderedValues: Array<{
            value: string;
            sortOrder: number;
        }>;
        version: number;
    };
}

// Bulk Operations Response
export interface BulkAddValuesResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        addedValues: DropdownValue[];
        totalAdded: number;
        totalValues: number;
    };
}

export interface BulkUpdateValuesResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        updatedValues: DropdownValue[];
        totalUpdated: number;
        version: number;
    };
}

export interface BulkDeleteValuesResponse {
    status: boolean;
    message: string;
    data: {
        dropdownId: string;
        removedValues: string[];
        totalRemoved: number;
        remainingValues: number;
    };
}

// Statistics Response
export interface DropdownStatsResponse {
    status: boolean;
    message: string;
    data: {
        statistics: DropdownStats;
    };
}

// Categories Response
export interface DropdownCategoriesResponse {
    status: boolean;
    message: string;
    data: {
        categories: Array<{
            category: string;
            name: string;
            description?: string;
            count: number;
        }>;
    };
}
