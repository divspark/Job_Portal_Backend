import { Request, Response } from 'express';
import SectorSpecializationModel from '../../Model/SectorSpecialization';
import { dbError, InputValidator } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import mongoose from 'mongoose';
import {
    SectorSpecializationRequest,
    SectorSpecializationResponse
} from '../../Lib/DataTypes/Requests/SuperAdmin/SectorSpecialization';
import { SectorSpecializationModelType } from '../../Lib/DataTypes/Models/SectorSpecialization';
import { Res } from '../../Lib/DataTypes/Common';

const create = (
    req: Request<any, any, SectorSpecializationRequest>,
    res: Response<Res<SectorSpecializationResponse>>
) => {
    const createSectorSpecialization = () => {
        const _id = new mongoose.Types.ObjectId();
        const sectorSpecializationData: SectorSpecializationModelType<{
            _id: mongoose.Types.ObjectId;
        }> = {
            ...req.body,
            _id,
            status: 'active'
        };
        const sectorSpecializationModel = new SectorSpecializationModel(sectorSpecializationData);
        sectorSpecializationModel
            .save()
            .then(() => {
                const response: Res<SectorSpecializationResponse> = {
                    data: {
                        _id: _id.toString(),
                        name: sectorSpecializationData.name,
                        status: sectorSpecializationData.status
                    },
                    status: true,
                    message: 'Sector specialization created successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };
    InputValidator(req.body, {
        name: 'required|string'
    })
        .then(() => {
            SectorSpecializationModel.findOne({ name: req.body.name }).then((result) => {
                if (result) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'Sector specialization already exists'
                    });
                    return;
                }
                createSectorSpecialization();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const getAll = (_req: Request, res: Response<Res<SectorSpecializationResponse[]>>) => {
    SectorSpecializationModel.find({ status: 'active' })
        .select('-__v -createdAt -updatedAt')
        .lean()
        .then((result) => {
            const formattedResult = result.map((item) => ({
                _id: item._id.toString(),
                name: item.name,
                status: item.status
            }));

            res.status(ResponseCode.SUCCESS).json({
                data: formattedResult,
                status: true,
                message: 'Sector specialization fetched successfully'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const update = (req: Request, res: Response<Res<SectorSpecializationResponse>>) => {
    const updateSectorSpecialization = () => {
        const _id = new mongoose.Types.ObjectId(req.params.id);
        const sectorSpecializationData: SectorSpecializationModelType<{
            _id: mongoose.Types.ObjectId;
        }> = {
            ...req.body,
            _id,
            status: 'active'
        };
        SectorSpecializationModel.findByIdAndUpdate(_id, sectorSpecializationData, { new: true })
            .select('-__v -createdAt -updatedAt')
            .lean()
            .then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Sector specialization not found'
                    });
                    return;
                }
                const response: Res<SectorSpecializationResponse> = {
                    data: {
                        _id: result._id.toString(),
                        name: result.name,
                        status: result.status
                    },
                    status: true,
                    message: 'Sector specialization updated successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };
    InputValidator(req.body, {
        name: 'required|string'
    })
        .then(() => {
            // Check if the name already exists for another document
            SectorSpecializationModel.findOne({
                name: req.body.name,
                _id: { $ne: req.params.id }
            }).then((result) => {
                if (result) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'Sector specialization with this name already exists'
                    });
                    return;
                }
                updateSectorSpecialization();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const deleteSectorSpecialization = (
    req: Request,
    res: Response<Res<SectorSpecializationResponse>>
) => {
    const _id = new mongoose.Types.ObjectId(req.params.id);
    SectorSpecializationModel.findByIdAndDelete(_id)
        .select('-__v -createdAt -updatedAt')
        .lean()
        .then((result) => {
            if (!result) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Sector specialization not found'
                });
                return;
            }
            const response: Res<SectorSpecializationResponse> = {
                data: {
                    _id: result._id.toString(),
                    name: result.name,
                    status: result.status
                },
                status: true,
                message: 'Sector specialization deleted successfully'
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const toggleStatus = (req: Request, res: Response<Res<SectorSpecializationResponse>>) => {
    const toggleSectorSpecializationStatus = () => {
        const _id = new mongoose.Types.ObjectId(req.params.id);
        SectorSpecializationModel.findByIdAndUpdate(_id, { status: req.body.status }, { new: true })
            .select('-__v -createdAt -updatedAt')
            .lean()
            .then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Sector specialization not found'
                    });
                    return;
                }
                const response: Res<SectorSpecializationResponse> = {
                    data: {
                        _id: result._id.toString(),
                        name: result.name,
                        status: result.status
                    },
                    status: true,
                    message: 'Sector specialization status updated successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };
    InputValidator(req.body, {
        status: 'required|string'
    })
        .then(() => {
            //*check if the sector specialization is exist
            SectorSpecializationModel.findOne({ _id: req.params.id }).then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Sector specialization not found'
                    });
                    return;
                }
                toggleSectorSpecializationStatus();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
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

export default SectorSpecializationController;
