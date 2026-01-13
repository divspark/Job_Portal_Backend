"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Skill_1 = __importDefault(require("../../Model/Skill"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const mongoose_1 = __importDefault(require("mongoose"));
const create = (req, res) => {
    const createSkill = () => {
        const _id = new mongoose_1.default.Types.ObjectId();
        const skillData = {
            skillName: req.body.skillName,
            _id,
            isActive: true
        };
        const skillModel = new Skill_1.default(skillData);
        skillModel
            .save()
            .then(() => {
            const response = {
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        skillName: 'required|string'
    })
        .then(() => {
        Skill_1.default.findOne({ skillName: req.body.skillName }).then((result) => {
            if (result) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Skill already exists'
                });
                return;
            }
            createSkill();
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
    Skill_1.default.find()
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            data: result,
            status: true,
            message: 'Skills fetched successfully'
        });
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const getById = (req, res) => {
    const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
    Skill_1.default.findById(_id)
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
        if (!result) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const update = (req, res) => {
    const updateSkill = () => {
        const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
        const skillData = {
            skillName: req.body.skillName,
            _id
        };
        Skill_1.default.findByIdAndUpdate(_id, skillData, { new: true })
            .select('_id skillName isActive createdAt updatedAt')
            .lean()
            .then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        skillName: 'required|string'
    })
        .then(() => {
        // Check if the name already exists for another document
        Skill_1.default.findOne({
            skillName: req.body.skillName,
            _id: { $ne: req.params.id }
        }).then((result) => {
            if (result) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Skill with this name already exists'
                });
                return;
            }
            updateSkill();
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const deleteSkill = (req, res) => {
    const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
    Skill_1.default.findByIdAndDelete(_id)
        .select('_id skillName isActive createdAt updatedAt')
        .lean()
        .then((result) => {
        if (!result) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const toggleStatus = (req, res) => {
    const toggleSkillStatus = () => {
        const _id = new mongoose_1.default.Types.ObjectId(req.params.id);
        Skill_1.default.findByIdAndUpdate(_id, { isActive: req.body.isActive }, { new: true })
            .select('_id skillName isActive createdAt updatedAt')
            .lean()
            .then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => {
            (0, ErrorHandler_1.dbError)(error, res);
        });
    };
    (0, ErrorHandler_1.InputValidator)(req.body, {
        isActive: 'required|boolean'
    })
        .then(() => {
        // Check if the skill exists
        Skill_1.default.findOne({ _id: req.params.id }).then((result) => {
            if (!result) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Skill not found'
                });
                return;
            }
            toggleSkillStatus();
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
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
exports.default = SkillController;
