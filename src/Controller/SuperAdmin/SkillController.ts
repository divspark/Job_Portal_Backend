import { Request, Response } from 'express';
import SkillModel from '../../Model/Skill';
import {
    CreateSkillRequest,
    UpdateSkillRequest
} from '../../Lib/DataTypes/Requests/SuperAdmin/Skill';
import { SkillResponse } from '../../Lib/DataTypes/Responses/SuperAdmin/Skill';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError, InputValidator } from '../../Lib/Utils/ErrorHandler';
import { Res } from '../../Lib/DataTypes/Common';
import mongoose from 'mongoose';

const create = (req: Request<any, any, CreateSkillRequest>, res: Response<Res<SkillResponse>>) => {
    const createSkill = () => {
        const _id = new mongoose.Types.ObjectId();
        const skillData = {
            skillName: req.body.skillName,
            _id,
            isActive: true
        };
        const skillModel = new SkillModel(skillData);
        skillModel
            .save()
            .then(() => {
                const response: Res<SkillResponse> = {
                    data: {
                        _id: _id.toString(),
                        skillName: skillData.skillName,
                        isActive: skillData.isActive,
                        createdAt: new Date(),
                        updatedAt: new Date()
                    },
                    status: true,
                    message: 'Skill created successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };

    InputValidator(req.body, {
        skillName: 'required|string'
    })
        .then(() => {
            SkillModel.findOne({ skillName: req.body.skillName }).then((result) => {
                if (result) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'Skill already exists'
                    });
                    return;
                }
                createSkill();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const getAll = (_req: Request, res: Response<Res>) => {
    SkillModel.find()
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
            res.status(ResponseCode.SUCCESS).json({
                data: result,
                status: true,
                message: 'Skills fetched successfully'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const getById = (req: Request, res: Response<Res>) => {
    const _id = new mongoose.Types.ObjectId(req.params.id);
    SkillModel.findById(_id)
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
            if (!result) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Skill not found'
                });
                return;
            }
            const response = {
                data: result,
                status: true,
                message: 'Skill fetched successfully'
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const update = (req: Request, res: Response<Res>) => {
    const updateSkill = () => {
        const _id = new mongoose.Types.ObjectId(req.params.id);
        const skillData = {
            skillName: req.body.skillName,
            _id
        };
        SkillModel.findByIdAndUpdate(_id, skillData, { new: true })
            .select('_id skillName isActive createdAt updatedAt')
            .lean()
            .then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Skill not found'
                    });
                    return;
                }
                const response = {
                    data: result,
                    status: true,
                    message: 'Skill updated successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };

    InputValidator(req.body, {
        skillName: 'required|string'
    })
        .then(() => {
            // Check if the name already exists for another document
            SkillModel.findOne({
                skillName: req.body.skillName,
                _id: { $ne: req.params.id }
            }).then((result) => {
                if (result) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'Skill with this name already exists'
                    });
                    return;
                }
                updateSkill();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const deleteSkill = (req: Request, res: Response<Res>) => {
    const _id = new mongoose.Types.ObjectId(req.params.id);
    SkillModel.findByIdAndDelete(_id)
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
            if (!result) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Skill not found'
                });
                return;
            }
            const response = {
                data: result,
                status: true,
                message: 'Skill deleted successfully'
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const toggleStatus = (req: Request, res: Response<Res>) => {
    const toggleSkillStatus = () => {
        const _id = new mongoose.Types.ObjectId(req.params.id);
        SkillModel.findByIdAndUpdate(_id, { isActive: req.body.isActive }, { new: true })
            .select('_id skillName isActive createdAt updatedAt')
            .lean()
            .then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Skill not found'
                    });
                    return;
                }
                const response = {
                    data: result,
                    status: true,
                    message: 'Skill status updated successfully'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            })
            .catch((error) => {
                dbError(error, res);
            });
    };

    InputValidator(req.body, {
        isActive: 'required|boolean'
    })
        .then(() => {
            // Check if the skill exists
            SkillModel.findOne({ _id: req.params.id }).then((result) => {
                if (!result) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Skill not found'
                    });
                    return;
                }
                toggleSkillStatus();
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const SkillController = {
    create,
    getAll,
    getById,
    update,
    delete: deleteSkill,
    toggleStatus
};

export default SkillController;
