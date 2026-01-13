import { Document, ObjectId } from 'mongoose';

export interface DropdownValue {
    value: string;
    label: string;
    description?: string;
    isActive: boolean;
    sortOrder: number;
    metadata?: Record<string, any>;
    _id?: ObjectId;
}

export interface DropdownModelType extends Document {
    // Basic Information
    dropdownId: string;
    name: string;
    description?: string;
    category: string;
    values: DropdownValue[];
    
    // Status and System
    isActive: boolean;
    isSystem: boolean;
    
    // Audit Fields
    createdBy: ObjectId;
    updatedBy?: ObjectId;
    version: number;
    
    // Virtual Fields
    activeValuesCount: number;
    totalValuesCount: number;
    
    // Methods
    addValue(newValue: Omit<DropdownValue, 'isActive' | 'sortOrder'>): Promise<this>;
    updateValue(valueString: string, updateData: Partial<DropdownValue>): Promise<this>;
    removeValue(valueString: string): Promise<this>;
    toggleValueStatus(valueString: string): Promise<this>;
    reorderValues(valueOrders: Array<{value: string, sortOrder: number}>): Promise<this>;
    
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface DropdownCategory {
    category: string;
    name: string;
    description?: string;
    count: number;
}

export interface DropdownStats {
    totalDropdowns: number;
    activeDropdowns: number;
    inactiveDropdowns: number;
    systemDropdowns: number;
    customDropdowns: number;
    totalValues: number;
    activeValues: number;
    categories: DropdownCategory[];
}
