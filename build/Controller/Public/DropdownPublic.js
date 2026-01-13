"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
// Public method to get dropdown values (no authentication required)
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
const DropdownPublicController = {
    getDropdownValues
};
exports.default = DropdownPublicController;
