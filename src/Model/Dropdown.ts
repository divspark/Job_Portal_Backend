import mongoose, { Schema, Document } from 'mongoose';
import { DropdownModelType } from '../Lib/DataTypes/Models/Dropdown';

const DropdownSchema = new Schema<DropdownModelType>(
    {
        dropdownId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        values: [{
            value: {
                type: String,
                required: true,
                trim: true
            },
            label: {
                type: String,
                required: true,
                trim: true
            },
            description: {
                type: String,
                trim: true
            },
            isActive: {
                type: Boolean,
                default: true
            },
            sortOrder: {
                type: Number,
                default: 0
            },
            metadata: {
                type: Schema.Types.Mixed,
                default: {}
            }
        }],
        isActive: {
            type: Boolean,
            default: true
        },
        isSystem: {
            type: Boolean,
            default: false
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'Admin',
            required: true
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'Admin'
        },
        version: {
            type: Number,
            default: 1
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Indexes for better query performance
// Note: dropdownId already has unique: true which creates an index
DropdownSchema.index({ category: 1 });
DropdownSchema.index({ isActive: 1 });
DropdownSchema.index({ 'values.value': 1 });
DropdownSchema.index({ 'values.isActive': 1 });

// Virtual for active values count
DropdownSchema.virtual('activeValuesCount').get(function() {
    return this.values.filter((value: any) => value.isActive).length;
});

// Virtual for total values count
DropdownSchema.virtual('totalValuesCount').get(function() {
    return this.values.length;
});

// Method to add a new value
DropdownSchema.methods.addValue = function(newValue: any) {
    this.values.push(newValue);
    this.version += 1;
    return this.save();
};

// Method to update a value by value string
DropdownSchema.methods.updateValue = function(valueString: string, updateData: any) {
    const valueIndex = this.values.findIndex((v: any) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values[valueIndex] = { ...this.values[valueIndex], ...updateData };
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};

// Method to remove a value by value string
DropdownSchema.methods.removeValue = function(valueString: string) {
    const valueIndex = this.values.findIndex((v: any) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values.splice(valueIndex, 1);
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};

// Method to toggle value active status
DropdownSchema.methods.toggleValueStatus = function(valueString: string) {
    const valueIndex = this.values.findIndex((v: any) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values[valueIndex].isActive = !this.values[valueIndex].isActive;
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};

// Method to reorder values
DropdownSchema.methods.reorderValues = function(valueOrders: Array<{value: string, sortOrder: number}>) {
    valueOrders.forEach(({ value, sortOrder }) => {
        const valueIndex = this.values.findIndex((v: any) => v.value === value);
        if (valueIndex !== -1) {
            this.values[valueIndex].sortOrder = sortOrder;
        }
    });
    this.version += 1;
    return this.save();
};

// Static method to get dropdown by dropdownId
DropdownSchema.statics.findByDropdownId = function(dropdownId: string) {
    return this.findOne({ dropdownId, isActive: true });
};

// Static method to get all dropdowns by category
DropdownSchema.statics.findByCategory = function(category: string) {
    return this.find({ category, isActive: true });
};

// Static method to get active values only
DropdownSchema.statics.getActiveValues = function(dropdownId: string) {
    return this.findOne({ dropdownId, isActive: true })
        .select('values')
        .then((dropdown: any) => {
            if (!dropdown) return null;
            return dropdown.values
                .filter((v: any) => v.isActive)
                .sort((a: any, b: any) => a.sortOrder - b.sortOrder);
        });
};

// Static methods are already defined above

const DropdownModel = mongoose.model<DropdownModelType>('Dropdown', DropdownSchema);

export default DropdownModel;
