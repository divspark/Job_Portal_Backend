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
exports.ToggleTrainingStatus = exports.DeleteTraining = exports.GetTraining = exports.GetMyTrainings = exports.UpdateTraining = exports.CreateTraining = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Training_1 = __importDefault(require("../../Model/Training"));
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
/**
 * Create a new training post
 */
const CreateTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        // Since all fields are optional, we don't need strict validation
        // Just validate the basic structure if needed
        // Create new training
        const training = new Training_1.default(Object.assign(Object.assign({}, req.body), { postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id, status: 'pending' // Pending approval by admin
         }));
        const savedTraining = yield training.save();
        yield savedTraining.populate(['skills', 'postedBy']);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training created successfully',
            data: savedTraining
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.CreateTraining = CreateTraining;
/**
 * Update an existing training
 */
const UpdateTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        // Validate training ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Find training and verify ownership
        const training = yield Training_1.default.findOne({
            _id: id,
            postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id
        });
        if (!training) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to update it'
            });
            return;
        }
        // Update training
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
exports.UpdateTraining = UpdateTraining;
/**
 * Get all trainings posted by the current corporate user
 */
const GetMyTrainings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        // Parse pagination parameters
        const page = parseInt(req.query.page || '1', 10);
        const limit = parseInt(req.query.limit || '10', 10);
        const skip = (page - 1) * limit;
        // Parse filter parameters
        const search = req.query.search || '';
        const trainingMode = req.query.trainingMode || '';
        const minimumExperience = req.query.minimumExperience || '';
        const status = req.query.status || '';
        // Parse sort parameters
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        // Build match stage for filtering
        const matchStage = {
            postedBy: new mongoose_1.default.Types.ObjectId((_a = req.User) === null || _a === void 0 ? void 0 : _a._id)
        };
        // Add search filter if provided
        if (search) {
            matchStage.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { qualificationsRequired: { $regex: search, $options: 'i' } }
            ];
        }
        // Add training mode filter if provided
        if (trainingMode) {
            matchStage.trainingMode = trainingMode;
        }
        // Add minimum experience filter if provided
        if (minimumExperience) {
            matchStage.minimumExperience = minimumExperience;
        }
        // Only apply status filter if a specific status is provided
        if (status && status.trim() !== '') {
            matchStage.status = status;
        }
        // Build sort object
        const sortStage = {};
        sortStage[sortBy] = sortOrder;
        const [trainings, trainingCount] = yield Promise.all([
            Training_1.default.aggregate([
                { $match: matchStage },
                {
                    $lookup: {
                        from: 'skills',
                        localField: 'skills',
                        foreignField: '_id',
                        as: 'skillDetails'
                    }
                },
                { $sort: sortStage },
                { $project: { __v: 0 } },
                { $skip: skip },
                { $limit: limit }
            ]),
            Training_1.default.countDocuments(matchStage)
        ]);
        // Get additional data for each training
        const enhancedTrainings = yield Promise.all(trainings.map((training) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g;
            // Get corporate details
            const corporate = yield Corporate_1.default.findById(training.postedBy).select('basicInformation spocInformation');
            // Get application statistics
            const applicationStats = yield TrainingApplication_1.default.aggregate([
                { $match: { trainingId: training._id } },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pendingApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        shortlistedApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                        },
                        enrolledApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] }
                        },
                        completedApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                        }
                    }
                }
            ]);
            const stats = applicationStats[0] || {
                totalApplications: 0,
                pendingApplications: 0,
                shortlistedApplications: 0,
                enrolledApplications: 0,
                completedApplications: 0
            };
            return Object.assign(Object.assign({}, training), { 
                // Location information (only for hybrid and in-person training)
                location: (training.trainingMode === 'hybrid' || training.trainingMode === 'in-person') ? {
                    address: training.address || '',
                    city: training.city || '',
                    state: training.state || '',
                    pincode: training.pincode || ''
                } : null, 
                // Posted by details
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyLogo: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyLogo) || '',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                    companyType: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyType) || '',
                    websiteURL: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.websiteURL) || '',
                    companyContactNumber: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyContactNumber) || null,
                    spocName: ((_g = corporate.spocInformation) === null || _g === void 0 ? void 0 : _g.fullName) || 'N/A'
                } : {
                    _id: null,
                    companyName: 'N/A',
                    companyLogo: '',
                    companyEmail: '',
                    companyType: '',
                    websiteURL: '',
                    companyContactNumber: null,
                    spocName: 'N/A'
                }, 
                // Application statistics
                applicationStats: stats });
        })));
        // Calculate pagination info
        const totalPages = Math.ceil(trainingCount / limit);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Trainings retrieved successfully',
            data: enhancedTrainings,
            pagination: {
                total: trainingCount,
                currentPage: page,
                totalPages: totalPages,
                limit: limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetMyTrainings = GetMyTrainings;
/**
 * Get a specific training by ID
 */
const GetTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        // Validate training ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Find training and verify ownership
        const training = yield Training_1.default.findOne({
            _id: id,
            postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id
        }).populate(['skills', 'postedBy']);
        if (!training) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to view it'
            });
            return;
        }
        // Get application statistics
        const applicationStats = yield TrainingApplication_1.default.aggregate([
            { $match: { trainingId: new mongoose_1.default.Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pendingApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    shortlistedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                    },
                    enrolledApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] }
                    },
                    completedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    }
                }
            }
        ]);
        const stats = applicationStats[0] || {
            totalApplications: 0,
            pendingApplications: 0,
            shortlistedApplications: 0,
            enrolledApplications: 0,
            completedApplications: 0
        };
        // Enhanced training response with all requested data
        const enhancedTraining = Object.assign(Object.assign({}, training.toObject()), { 
            // Location information (address, city, state, pincode)
            address: training.address || '', city: training.city || '', state: training.state || '', pincode: training.pincode || '', 
            // Number of applied candidates
            numberOfAppliedCandidates: stats.totalApplications, 
            // Application statistics
            applicationStats: stats });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: enhancedTraining
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetTraining = GetTraining;
/**
 * Delete a training
 */
const DeleteTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        // Validate training ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Find and delete training, verify ownership
        const deletedTraining = yield Training_1.default.findOneAndDelete({
            _id: id,
            postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id
        });
        if (!deletedTraining) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to delete it'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training deleted successfully',
            data: null
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.DeleteTraining = DeleteTraining;
/**
 * Activate/Deactivate a training
 */
const ToggleTrainingStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        const { status } = req.body;
        // Validate training ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Validate status
        if (!['active', 'inactive', 'closed'].includes(status)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid status. Must be active, inactive, or closed'
            });
            return;
        }
        // Update training status
        const updatedTraining = yield Training_1.default.findOneAndUpdate({ _id: id, postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id }, { $set: { status } }, { new: true, runValidators: true }).populate(['skills', 'postedBy']);
        if (!updatedTraining) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to update it'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: `Training ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : 'closed'} successfully`,
            data: updatedTraining
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.ToggleTrainingStatus = ToggleTrainingStatus;
exports.default = {
    CreateTraining: exports.CreateTraining,
    UpdateTraining: exports.UpdateTraining,
    GetMyTrainings: exports.GetMyTrainings,
    GetTraining: exports.GetTraining,
    DeleteTraining: exports.DeleteTraining,
    ToggleTrainingStatus: exports.ToggleTrainingStatus
};
