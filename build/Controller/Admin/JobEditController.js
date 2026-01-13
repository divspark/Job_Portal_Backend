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
exports.updateJobStatus = exports.updateJob = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Job_1 = __importDefault(require("../../Model/Job"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
/**
 * Admin update any job
 */
const updateJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Validate job ID
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job ID format'
            });
            return;
        }
        // Find the job
        const job = yield Job_1.default.findById(id);
        if (!job) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found'
            });
            return;
        }
        // Update job with provided fields
        const updatedJob = yield Job_1.default.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true }).populate(['requiredSkills', 'postedBy']);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job updated successfully',
            data: updatedJob
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.updateJob = updateJob;
/**
 * Admin update job status
 */
const updateJobStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status } = req.body;
        // Validate
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job ID format'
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
        // Update job status
        const updatedJob = yield Job_1.default.findByIdAndUpdate(id, { $set: { status } }, { new: true }).populate(['requiredSkills', 'postedBy']);
        if (!updatedJob) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: `Job ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : status === 'closed' ? 'closed' : 'updated'} successfully`,
            data: updatedJob
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.updateJobStatus = updateJobStatus;
const JobEditController = {
    updateJob: exports.updateJob,
    updateJobStatus: exports.updateJobStatus
};
exports.default = JobEditController;
