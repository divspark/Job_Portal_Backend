"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Create a new dropdown
const createDropdown = (req, res) => {
    try {
        const { dropdownId, name, description, category, values = [] } = req.body;
        const adminId = req.User._id;
        // Check if dropdown already exists
        Dropdown_1.default.findOne({ dropdownId })
            .then((existingDropdown) => {
            if (existingDropdown) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Dropdown with this ID already exists'
                });
                return;
            }
            // Create dropdown with initial values
            const dropdownData = {
                dropdownId,
                name,
                description,
                category,
                values: values.map((value, index) => (Object.assign(Object.assign({}, value), { isActive: true, sortOrder: value.sortOrder || index }))),
                createdBy: adminId,
                version: 1
            };
            const dropdown = new Dropdown_1.default(dropdownData);
            dropdown.save()
                .then((savedDropdown) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Dropdown created successfully',
                    data: {
                        dropdown: {
                            _id: savedDropdown._id.toString(),
                            dropdownId: savedDropdown.dropdownId,
                            name: savedDropdown.name,
                            description: savedDropdown.description,
                            category: savedDropdown.category,
                            values: savedDropdown.values,
                            isActive: savedDropdown.isActive,
                            isSystem: savedDropdown.isSystem,
                            createdBy: savedDropdown.createdBy.toString(),
                            version: savedDropdown.version,
                            createdAt: savedDropdown.createdAt.toISOString(),
                            updatedAt: savedDropdown.updatedAt.toISOString()
                        }
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get all dropdowns with filters and pagination
const getAllDropdowns = (req, res) => {
    try {
        const { page = 1, limit = 10, category, search, isActive, isSystem, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        // Build filter object
        const filter = {};
        if (category) {
            filter.category = category;
        }
        if (isActive !== undefined) {
            filter.isActive = String(isActive) === 'true';
        }
        if (isSystem !== undefined) {
            filter.isSystem = String(isSystem) === 'true';
        }
        if (search) {
            filter.$or = [
                { name: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { dropdownId: new RegExp(search, 'i') },
                { category: new RegExp(search, 'i') }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        // Calculate pagination
        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;
        console.log('filter ====>', filter);
        // Execute query
        Dropdown_1.default.find(filter)
            .populate('createdBy', 'firstName lastName email')
            .populate('updatedBy', 'firstName lastName email')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then((dropdowns) => __awaiter(void 0, void 0, void 0, function* () {
            const totalDropdowns = yield Dropdown_1.default.countDocuments(filter);
            const totalPages = Math.ceil(totalDropdowns / limitNum);
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Dropdowns retrieved successfully',
                data: {
                    dropdowns: dropdowns.map((dropdown) => {
                        var _a, _b, _c;
                        return ({
                            _id: dropdown._id.toString(),
                            dropdownId: dropdown.dropdownId,
                            name: dropdown.name,
                            description: dropdown.description,
                            category: dropdown.category,
                            activeValuesCount: dropdown.activeValuesCount,
                            totalValuesCount: dropdown.totalValuesCount,
                            isActive: dropdown.isActive,
                            isSystem: dropdown.isSystem,
                            createdBy: (dropdown.createdBy && dropdown.createdBy._id)
                                ? dropdown.createdBy._id.toString()
                                : ((_c = (_b = (_a = dropdown.createdBy) === null || _a === void 0 ? void 0 : _a.toString) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : null),
                            version: dropdown.version,
                            createdAt: dropdown.createdAt.toISOString(),
                            updatedAt: dropdown.updatedAt.toISOString()
                        });
                    }),
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        totalDropdowns,
                        limit: limitNum,
                        hasNextPage: pageNum < totalPages,
                        hasPrevPage: pageNum > 1
                    }
                }
            });
        }))
            .catch((error) => {
            console.log('error ====>', error);
            (0, ErrorHandler_1.dbError)(error, res);
        });
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get dropdown details by dropdownId
const getDropdownDetails = (req, res) => {
    try {
        const { dropdownId } = req.params;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .populate('createdBy', 'firstName lastName email')
            .populate('updatedBy', 'firstName lastName email')
            .then((dropdown) => {
            var _a, _b, _c, _d;
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Dropdown details retrieved successfully',
                data: {
                    dropdown: {
                        _id: dropdown._id.toString(),
                        dropdownId: dropdown.dropdownId,
                        name: dropdown.name,
                        description: dropdown.description,
                        category: dropdown.category,
                        values: dropdown.values,
                        activeValuesCount: dropdown.activeValuesCount,
                        totalValuesCount: dropdown.totalValuesCount,
                        isActive: dropdown.isActive,
                        isSystem: dropdown.isSystem,
                        createdBy: (dropdown.createdBy && dropdown.createdBy._id)
                            ? dropdown.createdBy._id.toString()
                            : ((_c = (_b = (_a = dropdown.createdBy) === null || _a === void 0 ? void 0 : _a.toString) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : null),
                        updatedBy: (_d = dropdown.updatedBy) === null || _d === void 0 ? void 0 : _d.toString(),
                        version: dropdown.version,
                        createdAt: dropdown.createdAt.toISOString(),
                        updatedAt: dropdown.updatedAt.toISOString()
                    }
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Update dropdown
const updateDropdown = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const updateData = req.body;
        const adminId = req.User._id;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            // Update dropdown
            Object.assign(dropdown, updateData);
            dropdown.updatedBy = adminId;
            dropdown.version += 1;
            dropdown.save()
                .then((updatedDropdown) => {
                var _a;
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Dropdown updated successfully',
                    data: {
                        dropdown: {
                            _id: updatedDropdown._id.toString(),
                            dropdownId: updatedDropdown.dropdownId,
                            name: updatedDropdown.name,
                            description: updatedDropdown.description,
                            category: updatedDropdown.category,
                            isActive: updatedDropdown.isActive,
                            isSystem: updatedDropdown.isSystem,
                            updatedBy: (_a = updatedDropdown.updatedBy) === null || _a === void 0 ? void 0 : _a.toString(),
                            version: updatedDropdown.version,
                            updatedAt: updatedDropdown.updatedAt.toISOString()
                        }
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get values for a specific dropdown
const getDropdownValues = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { activeOnly = true, search, sortBy = 'sortOrder', sortOrder = 'asc' } = req.query;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            let values = dropdown.values;
            // Filter by active status
            if (activeOnly) {
                values = values.filter((value) => value.isActive);
            }
            // Filter by search
            if (search) {
                const searchRegex = new RegExp(search, 'i');
                values = values.filter((value) => searchRegex.test(value.value) ||
                    searchRegex.test(value.label) ||
                    (value.description && searchRegex.test(value.description)));
            }
            // Sort values
            values.sort((a, b) => {
                const aVal = a[sortBy];
                const bVal = b[sortBy];
                if (sortOrder === 'asc') {
                    return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
                }
                else {
                    return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
                }
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Dropdown values retrieved successfully',
                data: {
                    dropdownId: dropdown.dropdownId,
                    dropdownName: dropdown.name,
                    values,
                    totalValues: dropdown.totalValuesCount,
                    activeValues: dropdown.activeValuesCount
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Add a new value to dropdown
const addValue = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { value, label, description, metadata, sortOrder } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            // Check if value already exists
            const existingValue = dropdown.values.find((v) => v.value === value);
            if (existingValue) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Value already exists in this dropdown'
                });
                return;
            }
            // Add new value
            const newValue = {
                value,
                label,
                description,
                isActive: true,
                sortOrder: sortOrder || dropdown.values.length,
                metadata: metadata || {}
            };
            dropdown.addValue(newValue)
                .then((updatedDropdown) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Value added successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        value: newValue,
                        totalValues: updatedDropdown.totalValuesCount
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Update a value in dropdown
const updateValue = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { value, newValue, label, description, metadata, sortOrder } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            // Prepare update data
            const updateData = {};
            if (newValue)
                updateData.value = newValue;
            if (label)
                updateData.label = label;
            if (description !== undefined)
                updateData.description = description;
            if (metadata !== undefined)
                updateData.metadata = metadata;
            if (sortOrder !== undefined)
                updateData.sortOrder = sortOrder;
            dropdown.updateValue(value, updateData)
                .then((updatedDropdown) => {
                const updatedValue = updatedDropdown.values.find((v) => v.value === (newValue || value));
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Value updated successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        value: updatedValue,
                        version: updatedDropdown.version
                    }
                });
            })
                .catch((error) => {
                if (error.message === 'Value not found') {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Value not found'
                    });
                }
                else {
                    (0, ErrorHandler_1.dbError)(error, res);
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Remove a value from dropdown
const removeValue = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { value } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            dropdown.removeValue(value)
                .then((updatedDropdown) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Value removed successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        removedValue: value,
                        remainingValues: updatedDropdown.totalValuesCount
                    }
                });
            })
                .catch((error) => {
                if (error.message === 'Value not found') {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Value not found'
                    });
                }
                else {
                    (0, ErrorHandler_1.dbError)(error, res);
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Toggle value active status
const toggleValueStatus = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { value } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            dropdown.toggleValueStatus(value)
                .then((updatedDropdown) => {
                const updatedValue = updatedDropdown.values.find((v) => v.value === value);
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Value status toggled successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        value: value,
                        isActive: updatedValue === null || updatedValue === void 0 ? void 0 : updatedValue.isActive
                    }
                });
            })
                .catch((error) => {
                if (error.message === 'Value not found') {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Value not found'
                    });
                }
                else {
                    (0, ErrorHandler_1.dbError)(error, res);
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Reorder values
const reorderValues = (req, res) => {
    try {
        const { dropdownId } = req.params;
        const { valueOrders } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            dropdown.reorderValues(valueOrders)
                .then((updatedDropdown) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Values reordered successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        reorderedValues: valueOrders,
                        version: updatedDropdown.version
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Bulk add values
const bulkAddValues = (req, res) => {
    try {
        const { dropdownId, values } = req.body;
        Dropdown_1.default.findByDropdownId(dropdownId)
            .then((dropdown) => {
            if (!dropdown) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Dropdown not found'
                });
                return;
            }
            // Check for duplicate values
            const existingValues = dropdown.values.map((v) => v.value);
            const duplicateValues = values.filter(v => existingValues.includes(v.value));
            if (duplicateValues.length > 0) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Some values already exist',
                    data: { duplicateValues: duplicateValues.map(v => v.value) }
                });
                return;
            }
            // Add all values
            const newValues = values.map((value, index) => (Object.assign(Object.assign({}, value), { isActive: true, sortOrder: value.sortOrder || (dropdown.values.length + index) })));
            dropdown.values.push(...newValues);
            dropdown.version += 1;
            dropdown.save()
                .then((updatedDropdown) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Values added successfully',
                    data: {
                        dropdownId: updatedDropdown.dropdownId,
                        addedValues: newValues,
                        totalAdded: newValues.length,
                        totalValues: updatedDropdown.totalValuesCount
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get dropdown statistics
const getDropdownStats = (req, res) => {
    try {
        Dropdown_1.default.aggregate([
            {
                $group: {
                    _id: null,
                    totalDropdowns: { $sum: 1 },
                    activeDropdowns: {
                        $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
                    },
                    inactiveDropdowns: {
                        $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
                    },
                    systemDropdowns: {
                        $sum: { $cond: [{ $eq: ['$isSystem', true] }, 1, 0] }
                    },
                    customDropdowns: {
                        $sum: { $cond: [{ $eq: ['$isSystem', false] }, 1, 0] }
                    },
                    totalValues: { $sum: { $size: '$values' } },
                    activeValues: {
                        $sum: {
                            $size: {
                                $filter: {
                                    input: '$values',
                                    cond: { $eq: ['$$this.isActive', true] }
                                }
                            }
                        }
                    }
                }
            }
        ]).then((stats) => {
            // Get categories
            Dropdown_1.default.aggregate([
                {
                    $group: {
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]).then((categories) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Dropdown statistics retrieved successfully',
                    data: {
                        statistics: Object.assign(Object.assign({}, stats[0]), { categories: categories.map(cat => ({
                                category: cat._id,
                                name: cat._id,
                                count: cat.count
                            })) })
                    }
                });
            });
        }).catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
const DropdownManagementController = {
    createDropdown,
    getAllDropdowns,
    getDropdownDetails,
    updateDropdown,
    getDropdownValues,
    addValue,
    updateValue,
    removeValue,
    toggleValueStatus,
    reorderValues,
    bulkAddValues,
    getDropdownStats
};
exports.default = DropdownManagementController;
