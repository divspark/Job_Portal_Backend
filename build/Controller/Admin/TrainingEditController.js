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
exports.updateTrainingStatus = exports.updateTraining = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Training_1 = __importDefault(require("../../Model/Training"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
/**
 * Admin update any training
 */
const updateTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Validate training ID
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Find the training
        const training = yield Training_1.default.findById(id);
        if (!training) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found'
            });
            return;
        }
        // Update training with provided fields
        const updatedTraining = yield Training_1.default.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true }).populate(['skills', 'postedBy']);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training updated successfully',
            data: updatedTraining
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.updateTraining = updateTraining;
/**
 * Admin update training status
 */
const updateTrainingStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status } = req.body;
        // Validate
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        if (!['pending', 'active', 'inactive', 'closed'].includes(status)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid status. Must be pending, active, inactive, or closed'
            });
            return;
        }
        // Update training status
        const updatedTraining = yield Training_1.default.findByIdAndUpdate(id, { $set: { status } }, { new: true }).populate(['skills', 'postedBy']);
        if (!updatedTraining) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: `Training ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : status === 'closed' ? 'closed' : 'updated'} successfully`,
            data: updatedTraining
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.updateTrainingStatus = updateTrainingStatus;
const TrainingEditController = {
    updateTraining: exports.updateTraining,
    updateTrainingStatus: exports.updateTrainingStatus
};
exports.default = TrainingEditController;
