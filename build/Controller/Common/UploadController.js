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
exports.deleteFile = exports.uploadSingleFile = void 0;
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const S3UploadService_1 = __importDefault(require("../../Lib/Utils/S3UploadService"));
const path_1 = __importDefault(require("path"));
/**
 * Controller function to upload a single file
 */
const uploadSingleFile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'No file uploaded'
            });
            return;
        }
        // Determine folder based on file type and optionally user
        let folderName = 'general';
        const fileType = req.file.mimetype.split('/')[0];
        if (fileType === 'image') {
            folderName = 'images';
        }
        else if (fileType === 'application') {
            folderName = 'documents';
        }
        // If user is authenticated, add user ID to folder path
        if (req.User && req.User._id) {
            folderName = `${req.User._id}/${folderName}`;
        }
        // Upload to S3
        const fileUrl = yield S3UploadService_1.default.uploadFileToS3(req.file, `${req.params.role}/${req.params.folder}/${folderName}`);
        const fileName = path_1.default.basename(fileUrl);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'File uploaded successfully',
            data: {
                fileUrl,
                fileName,
                mimeType: req.file.mimetype
            }
        });
    }
    catch (error) {
        console.error('File upload error:', error);
        if (error instanceof Error) {
            const fileError = error;
            if (fileError.name === 'FileUploadError') {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: fileError.message
                });
            }
            else {
                res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                    status: false,
                    message: 'Failed to upload file'
                });
            }
        }
        else {
            res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                status: false,
                message: 'An unknown error occurred'
            });
        }
    }
});
exports.uploadSingleFile = uploadSingleFile;
/**
 * Controller function to delete a file
 */
const deleteFile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { fileUrl } = req.body;
        if (!fileUrl) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'File URL is required'
            });
            return;
        }
        const fileName = S3UploadService_1.default.getFileNameFromUrl(fileUrl);
        yield S3UploadService_1.default.deleteFileFromS3(fileName);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'File deleted successfully',
            data: null
        });
    }
    catch (error) {
        console.error('File deletion error:', error);
        if (error instanceof Error) {
            const fileError = error;
            if (fileError.name === 'FileDeletionError' || fileError.name === 'UrlParsingError') {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: fileError.message
                });
            }
            else {
                res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                    status: false,
                    message: 'Failed to delete file'
                });
            }
        }
        else {
            res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                status: false,
                message: 'An unknown error occurred'
            });
        }
    }
});
exports.deleteFile = deleteFile;
const UploadController = {
    uploadSingleFile: exports.uploadSingleFile,
    deleteFile: exports.deleteFile
};
exports.default = UploadController;
