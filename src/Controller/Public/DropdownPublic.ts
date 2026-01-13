import { Request, Response } from 'express';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import DropdownModel from '../../Model/Dropdown';

// Public method to get dropdown values (no authentication required)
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

const DropdownPublicController = {
    getDropdownValues
};

export default DropdownPublicController;
