import { Request, Response } from 'express';
import mongoose from 'mongoose';
import DropdownModel from '../../Model/Dropdown';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import {
    CreateDropdownRequest,
    UpdateDropdownRequest,
    AddValueRequest,
    UpdateValueRequest,
    RemoveValueRequest,
    ToggleValueStatusRequest,
    ReorderValuesRequest,
    DropdownListRequest,
    ValuesListRequest,
    BulkAddValuesRequest,
    BulkUpdateValuesRequest,
    BulkDeleteValuesRequest
} from '../../Lib/DataTypes/Requests/Dropdown/DropdownManagement';

// Create a new dropdown
const createDropdown = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId, name, description, category, values = [] }: CreateDropdownRequest = req.body;
        const adminId = req.User!._id;

        // Check if dropdown already exists
        DropdownModel.findOne({ dropdownId })
            .then((existingDropdown) => {
                if (existingDropdown) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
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
                    values: values.map((value, index) => ({
                        ...value,
                        isActive: true,
                        sortOrder: (value as any).sortOrder || index
                    })),
                    createdBy: adminId,
                    version: 1
                };

                const dropdown = new DropdownModel(dropdownData);
                dropdown.save()
                    .then((savedDropdown) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Dropdown created successfully',
                            data: {
                                dropdown: {
                                    _id: (savedDropdown as any)._id.toString(),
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
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get all dropdowns with filters and pagination
const getAllDropdowns = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            search,
            isActive,
            isSystem,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        }: DropdownListRequest = req.query;

        // Build filter object
        const filter: any = {};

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
                { name: new RegExp(search as string, 'i') },
                { description: new RegExp(search as string, 'i') },
                { dropdownId: new RegExp(search as string, 'i') },
                { category: new RegExp(search as string, 'i') }
            ];
        }

        // Build sort object
        const sort: any = {};
        sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

        // Calculate pagination
        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;

        console.log('filter ====>', filter);

        // Execute query
        DropdownModel.find(filter)
            .populate('createdBy', 'firstName lastName email')
            .populate('updatedBy', 'firstName lastName email')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then(async (dropdowns) => {
                const totalDropdowns = await DropdownModel.countDocuments(filter);
                const totalPages = Math.ceil(totalDropdowns / limitNum);

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Dropdowns retrieved successfully',
                    data: {
                        dropdowns: dropdowns.map((dropdown: any) => ({
                            _id: dropdown._id.toString(),
                            dropdownId: dropdown.dropdownId,
                            name: dropdown.name,
                            description: dropdown.description,
                            category: dropdown.category,
                            activeValuesCount: dropdown.activeValuesCount,
                            totalValuesCount: dropdown.totalValuesCount,
                            isActive: dropdown.isActive,
                            isSystem: dropdown.isSystem,
                            createdBy: (dropdown.createdBy && (dropdown.createdBy as any)._id)
                                ? (dropdown.createdBy as any)._id.toString()
                                : ((dropdown.createdBy as any)?.toString?.() ?? null),
                            version: dropdown.version,
                            createdAt: dropdown.createdAt.toISOString(),
                            updatedAt: dropdown.updatedAt.toISOString()
                        })),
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
            })
            .catch((error: any) => {
                console.log('error ====>', error);
                dbError(error, res)
            });
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get dropdown details by dropdownId
const getDropdownDetails = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .populate('createdBy', 'firstName lastName email')
            .populate('updatedBy', 'firstName lastName email')
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                res.status(ResponseCode.SUCCESS).json({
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
                                createdBy: (dropdown.createdBy && (dropdown.createdBy as any)._id)
                                    ? (dropdown.createdBy as any)._id.toString()
                                    : ((dropdown.createdBy as any)?.toString?.() ?? null),
                            updatedBy: dropdown.updatedBy?.toString(),
                            version: dropdown.version,
                            createdAt: dropdown.createdAt.toISOString(),
                            updatedAt: dropdown.updatedAt.toISOString()
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update dropdown
const updateDropdown = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const updateData: UpdateDropdownRequest = req.body;
        const adminId = req.User!._id;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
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
                    .then((updatedDropdown: any) => {
                        res.status(ResponseCode.SUCCESS).json({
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
                                    updatedBy: updatedDropdown.updatedBy?.toString(),
                                    version: updatedDropdown.version,
                                    updatedAt: updatedDropdown.updatedAt.toISOString()
                                }
                            }
                        });
                    })
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get values for a specific dropdown
const getDropdownValues = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { activeOnly = true, search, sortBy = 'sortOrder', sortOrder = 'asc' } = req.query;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                let values = dropdown.values;

                // Filter by active status
                if (activeOnly) {
                    values = values.filter((value: any) => value.isActive);
                }

                // Filter by search
                if (search) {
                    const searchRegex = new RegExp(search as string, 'i');
                    values = values.filter((value: any) => 
                        searchRegex.test(value.value) || 
                        searchRegex.test(value.label) ||
                        (value.description && searchRegex.test(value.description))
                    );
                }

                // Sort values
                values.sort((a: any, b: any) => {
                    const aVal = a[sortBy as keyof typeof a];
                    const bVal = b[sortBy as keyof typeof b];
                    
                    if (sortOrder === 'asc') {
                        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
                    } else {
                        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
                    }
                });

                res.status(ResponseCode.SUCCESS).json({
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
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Add a new value to dropdown
const addValue = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { value, label, description, metadata, sortOrder }: AddValueRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                // Check if value already exists
                const existingValue = dropdown.values.find((v: any) => v.value === value);
                if (existingValue) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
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
                    .then((updatedDropdown: any) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Value added successfully',
                            data: {
                                dropdownId: updatedDropdown.dropdownId,
                                value: newValue,
                                totalValues: updatedDropdown.totalValuesCount
                            }
                        });
                    })
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update a value in dropdown
const updateValue = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { value, newValue, label, description, metadata, sortOrder }: UpdateValueRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                // Prepare update data
                const updateData: any = {};
                if (newValue) updateData.value = newValue;
                if (label) updateData.label = label;
                if (description !== undefined) updateData.description = description;
                if (metadata !== undefined) updateData.metadata = metadata;
                if (sortOrder !== undefined) updateData.sortOrder = sortOrder;

                dropdown.updateValue(value, updateData)
                    .then((updatedDropdown: any) => {
                        const updatedValue = updatedDropdown.values.find((v: any) => 
                            v.value === (newValue || value)
                        );

                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Value updated successfully',
                            data: {
                                dropdownId: updatedDropdown.dropdownId,
                                value: updatedValue,
                                version: updatedDropdown.version
                            }
                        });
                    })
                    .catch((error: any) => {
                        if (error.message === 'Value not found') {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: 'Value not found'
                            });
                        } else {
                            dbError(error, res);
                        }
                    });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Remove a value from dropdown
const removeValue = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { value }: RemoveValueRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                dropdown.removeValue(value)
                    .then((updatedDropdown: any) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Value removed successfully',
                            data: {
                                dropdownId: updatedDropdown.dropdownId,
                                removedValue: value,
                                remainingValues: updatedDropdown.totalValuesCount
                            }
                        });
                    })
                    .catch((error: any) => {
                        if (error.message === 'Value not found') {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: 'Value not found'
                            });
                        } else {
                            dbError(error, res);
                        }
                    });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Toggle value active status
const toggleValueStatus = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { value }: ToggleValueStatusRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                dropdown.toggleValueStatus(value)
                    .then((updatedDropdown: any) => {
                        const updatedValue = updatedDropdown.values.find((v: any) => v.value === value);

                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Value status toggled successfully',
                            data: {
                                dropdownId: updatedDropdown.dropdownId,
                                value: value,
                                isActive: updatedValue?.isActive
                            }
                        });
                    })
                    .catch((error: any) => {
                        if (error.message === 'Value not found') {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: 'Value not found'
                            });
                        } else {
                            dbError(error, res);
                        }
                    });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Reorder values
const reorderValues = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId } = req.params;
        const { valueOrders }: ReorderValuesRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                dropdown.reorderValues(valueOrders)
                    .then((updatedDropdown: any) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Values reordered successfully',
                            data: {
                                dropdownId: updatedDropdown.dropdownId,
                                reorderedValues: valueOrders,
                                version: updatedDropdown.version
                            }
                        });
                    })
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Bulk add values
const bulkAddValues = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { dropdownId, values }: BulkAddValuesRequest = req.body;

        (DropdownModel as any).findByDropdownId(dropdownId)
            .then((dropdown: any) => {
                if (!dropdown) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Dropdown not found'
                    });
                    return;
                }

                // Check for duplicate values
                const existingValues = dropdown.values.map((v: any) => v.value);
                const duplicateValues = values.filter(v => existingValues.includes(v.value));
                
                if (duplicateValues.length > 0) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'Some values already exist',
                        data: { duplicateValues: duplicateValues.map(v => v.value) }
                    });
                    return;
                }

                // Add all values
                const newValues = values.map((value, index) => ({
                    ...value,
                    isActive: true,
                    sortOrder: value.sortOrder || (dropdown.values.length + index)
                }));

                dropdown.values.push(...newValues);
                dropdown.version += 1;

                dropdown.save()
                    .then((updatedDropdown: any) => {
                        res.status(ResponseCode.SUCCESS).json({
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
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get dropdown statistics
const getDropdownStats = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        DropdownModel.aggregate([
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
            DropdownModel.aggregate([
                {
                    $group: {
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]).then((categories) => {
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Dropdown statistics retrieved successfully',
                    data: {
                        statistics: {
                            ...stats[0],
                            categories: categories.map(cat => ({
                                category: cat._id,
                                name: cat._id,
                                count: cat.count
                            }))
                        }
                    }
                });
            });
        }).catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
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

export default DropdownManagementController;
