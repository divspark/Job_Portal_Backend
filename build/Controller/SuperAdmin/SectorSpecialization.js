"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const SectorSpecialization_1 = __importDefault(require("../../Model/SectorSpecialization"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const mongoose_1 = __importDefault(require("mongoose"));
const create = (req, res) => {
    const createSectorSpecialization = () => {
        const _id = new mongoose_1.default.Types.ObjectId();
        const sectorSpecializationData = Object.assign(Object.assign({}, req.body), { _id, status: 'active' });
        const sectorSpecializationModel = new SectorSpecialization_1.default(sectorSpecializationData);
        sectorSpecializationModel
            .save()
            .then(() => {
            const response = {
                data: {
                    _id: _id.toString(),
                    name: sectorSpecializationData.name,
                    status: sectorSpecializationData.status
                },
                status: true,
                message: 'Sector specialization created successfully'
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        name: 'required|string'
    })
        .then(() => {
        SectorSpecialization_1.default.findOne({ name: req.body.name }).then((result) => {
            if (result) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Sector specialization already exists'
                });
                return;
            }
            createSectorSpecialization();
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const getAll = (_req, res) => {
    SectorSpecialization_1.default.find({ status: 'active' })
        .select('-__v -createdAt -updatedAt')
        .lean()
        .then((result) => {
        const formattedResult = result.map((item) => ({
            _id: item._id.toString(),
            name: item.name,
            status: item.status
        }));
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            data: formattedResult,
            status: true,
            message: 'Sector specialization fetched successfully'
        });
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const update = (req, res) => {
    const updateSectorSpecialization = () => {
        const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
        const sectorSpecializationData = Object.assign(Object.assign({}, req.body), { _id, status: 'active' });
        SectorSpecialization_1.default.findByIdAndUpdate(_id, sectorSpecializationData, { new: true })
            .select('-__v -createdAt -updatedAt')
            .lean()
            .then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Sector specialization not found'
                });
                return;
            }
            const response = {
                data: {
                    _id: result._id.toString(),
                    name: result.name,
                    status: result.status
                },
                status: true,
                message: 'Sector specialization updated successfully'
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        name: 'required|string'
    })
        .then(() => {
        // Check if the name already exists for another document
        SectorSpecialization_1.default.findOne({
            name: req.body.name,
            _id: { $ne: req.params.id }
        }).then((result) => {
            if (result) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Sector specialization with this name already exists'
                });
                return;
            }
            updateSectorSpecialization();
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const deleteSectorSpecialization = (req, res) => {
    const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
    SectorSpecialization_1.default.findByIdAndDelete(_id)
        .select('-__v -createdAt -updatedAt')
        .lean()
        .then((result) => {
        if (!result) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Sector specialization not found'
            });
            return;
        }
        const response = {
            data: {
                _id: result._id.toString(),
                name: result.name,
                status: result.status
            },
            status: true,
            message: 'Sector specialization deleted successfully'
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const toggleStatus = (req, res) => {
    const toggleSectorSpecializationStatus = () => {
        const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
        SectorSpecialization_1.default.findByIdAndUpdate(_id, { status: req.body.status }, { new: true })
            .select('-__v -createdAt -updatedAt')
            .lean()
            .then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Sector specialization not found'
                });
                return;
            }
            const response = {
                data: {
                    _id: result._id.toString(),
                    name: result.name,
                    status: result.status
                },
                status: true,
                message: 'Sector specialization status updated successfully'
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        status: 'required|string'
    })
        .then(() => {
        //*check if the sector specialization is exist
        SectorSpecialization_1.default.findOne({ _id: req.params.id }).then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Sector specialization not found'
                });
                return;
            }
            toggleSectorSpecializationStatus();
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const SectorSpecializationController = {
    create,
    getAll,
    update,
    delete: deleteSectorSpecialization,
    toggleStatus
};
exports.default = SectorSpecializationController;
