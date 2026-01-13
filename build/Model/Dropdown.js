"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const DropdownSchema = new mongoose_1.Schema({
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
                type: mongoose_1.Schema.Types.Mixed,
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Admin',
        required: true
    },
    updatedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    version: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true,
    versionKey: false
});
// Indexes for better query performance
// Note: dropdownId already has unique: true which creates an index
DropdownSchema.index({ category: 1 });
DropdownSchema.index({ isActive: 1 });
DropdownSchema.index({ 'values.value': 1 });
DropdownSchema.index({ 'values.isActive': 1 });
// Virtual for active values count
DropdownSchema.virtual('activeValuesCount').get(function () {
    return this.values.filter((value) => value.isActive).length;
});
// Virtual for total values count
DropdownSchema.virtual('totalValuesCount').get(function () {
    return this.values.length;
});
// Method to add a new value
DropdownSchema.methods.addValue = function (newValue) {
    this.values.push(newValue);
    this.version += 1;
    return this.save();
};
// Method to update a value by value string
DropdownSchema.methods.updateValue = function (valueString, updateData) {
    const valueIndex = this.values.findIndex((v) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values[valueIndex] = Object.assign(Object.assign({}, this.values[valueIndex]), updateData);
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};
// Method to remove a value by value string
DropdownSchema.methods.removeValue = function (valueString) {
    const valueIndex = this.values.findIndex((v) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values.splice(valueIndex, 1);
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};
// Method to toggle value active status
DropdownSchema.methods.toggleValueStatus = function (valueString) {
    const valueIndex = this.values.findIndex((v) => v.value === valueString);
    if (valueIndex !== -1) {
        this.values[valueIndex].isActive = !this.values[valueIndex].isActive;
        this.version += 1;
        return this.save();
    }
    throw new Error('Value not found');
};
// Method to reorder values
DropdownSchema.methods.reorderValues = function (valueOrders) {
    valueOrders.forEach(({ value, sortOrder }) => {
        const valueIndex = this.values.findIndex((v) => v.value === value);
        if (valueIndex !== -1) {
            this.values[valueIndex].sortOrder = sortOrder;
        }
    });
    this.version += 1;
    return this.save();
};
// Static method to get dropdown by dropdownId
DropdownSchema.statics.findByDropdownId = function (dropdownId) {
    return this.findOne({ dropdownId, isActive: true });
};
// Static method to get all dropdowns by category
DropdownSchema.statics.findByCategory = function (category) {
    return this.find({ category, isActive: true });
};
// Static method to get active values only
DropdownSchema.statics.getActiveValues = function (dropdownId) {
    return this.findOne({ dropdownId, isActive: true })
        .select('values')
        .then((dropdown) => {
        if (!dropdown)
            return null;
        return dropdown.values
            .filter((v) => v.isActive)
            .sort((a, b) => a.sortOrder - b.sortOrder);
    });
};
// Static methods are already defined above
const DropdownModel = mongoose_1.default.model('Dropdown', DropdownSchema);
exports.default = DropdownModel;
