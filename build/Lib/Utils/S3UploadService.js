"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.getFileNameFromUrl = exports.deleteFileFromS3 = exports.getSignedUrl = exports.uploadFileToS3 = exports.upload = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const multer_1 = __importDefault(require("multer"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.configDotenv)();
// S3 client configuration
const s3Client = new client_s3_1.S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
});
const bucketName = process.env.AWS_S3_BUCKET_NAME || '';
console.log('S3 Bucket Name:', bucketName);
/**
 * Custom error class for file upload issues
 */
class FileUploadError extends Error {
    constructor(message) {
        super(message);
        this.name = 'FileUploadError';
    }
}
/**
* Multer configuration for file upload
* - Memory storage to keep files in memory
* - File size limit of 10MB
* - File type validation for images and documents
*/
const storage = multer_1.default.memoryStorage();
exports.upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20MB file size limit
    },
    fileFilter: (req, file, callback) => {
        // File type validation
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        }
        else {
            callback(new Error('Invalid file type. Only JPG, PNG, GIF, PDF and DOC files are allowed.'));
        }
    }
});
/**
 * Upload file to S3 from a buffer or local file
 * @param file File object with buffer or path
 * @param folderName Optional folder name in the S3 bucket
 * @returns URL of the uploaded file
 */
const uploadFileToS3 = (file_1, ...args_1) => __awaiter(void 0, [file_1, ...args_1], void 0, function* (file, folderName = 'uploads') {
    try {
        // Generate a unique filename to prevent overwrites
        const fileExtension = path_1.default.extname(file.originalname);
        const fileName = `${folderName}/${(0, uuid_1.v4)()}${fileExtension}`;
        // Get file content - either from buffer or file path
        let fileContent;
        if (file.buffer) {
            fileContent = file.buffer;
        }
        else if (file.path) {
            fileContent = fs_1.default.readFileSync(file.path);
        }
        else {
            throw new FileUploadError('File buffer or path is required');
        }
        // Set up the upload parameters
        const params = {
            Bucket: bucketName,
            Key: fileName,
            Body: fileContent,
            ContentType: file.mimetype,
            ACL: 'public-read' // Make the file publicly accessible
        };
        // Upload to S3
        yield s3Client.send(new client_s3_1.PutObjectCommand(params));
        // Generate and return the file URL
        return `https://${bucketName}.s3.amazonaws.com/${fileName}`;
    }
    catch (error) {
        if (error instanceof FileUploadError) {
            console.error('File preparation error:', error.message);
            throw error;
        }
        else if (error instanceof client_s3_1.S3ServiceException) {
            console.error('AWS S3 service error:', error.name, error.message);
            throw new FileUploadError(`S3 service error: ${error.message}`);
        }
        else if (error instanceof Error) {
            console.error('Error uploading file to S3:', error.message);
            throw new FileUploadError(`Upload failed: ${error.message}`);
        }
        else {
            console.error('Unknown error during file upload:', error);
            throw new FileUploadError('Unknown error occurred during file upload');
        }
    }
});
exports.uploadFileToS3 = uploadFileToS3;
/**
 * Custom error class for URL generation issues
 */
class SignedUrlError extends Error {
    constructor(message) {
        super(message);
        this.name = 'SignedUrlError';
    }
}
/**
 * Get signed URL for temporary access to a private file
 * @param fileName Name of the file in S3
 * @param expiryTime URL expiration time in seconds
 * @returns Signed URL
 */
const getSignedUrl = (fileName_1, ...args_1) => __awaiter(void 0, [fileName_1, ...args_1], void 0, function* (fileName, expiryTime = 3600) {
    try {
        const { getSignedUrl } = yield Promise.resolve().then(() => __importStar(require('@aws-sdk/s3-request-presigner')));
        const command = new client_s3_1.PutObjectCommand({
            Bucket: bucketName,
            Key: fileName
        });
        return yield getSignedUrl(s3Client, command, { expiresIn: expiryTime });
    }
    catch (error) {
        if (error instanceof client_s3_1.S3ServiceException) {
            console.error('AWS S3 service error during URL signing:', error.name, error.message);
            throw new SignedUrlError(`S3 service error: ${error.message}`);
        }
        else if (error instanceof Error) {
            console.error('Error generating signed URL:', error.message);
            throw new SignedUrlError(`Failed to generate signed URL: ${error.message}`);
        }
        else {
            console.error('Unknown error during URL signing:', error);
            throw new SignedUrlError('Unknown error occurred during URL signing');
        }
    }
});
exports.getSignedUrl = getSignedUrl;
/**
 * Custom error class for file deletion issues
 */
class FileDeletionError extends Error {
    constructor(message) {
        super(message);
        this.name = 'FileDeletionError';
    }
}
/**
 * Delete file from S3
 * @param fileName Name of the file to delete
 */
const deleteFileFromS3 = (fileName) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { DeleteObjectCommand } = yield Promise.resolve().then(() => __importStar(require('@aws-sdk/client-s3')));
        yield s3Client.send(new DeleteObjectCommand({
            Bucket: bucketName,
            Key: fileName
        }));
    }
    catch (error) {
        if (error instanceof client_s3_1.S3ServiceException) {
            console.error('AWS S3 service error during deletion:', error.name, error.message);
            throw new FileDeletionError(`S3 service error: ${error.message}`);
        }
        else if (error instanceof Error) {
            console.error('Error deleting file from S3:', error.message);
            throw new FileDeletionError(`Failed to delete file: ${error.message}`);
        }
        else {
            console.error('Unknown error during file deletion:', error);
            throw new FileDeletionError('Unknown error occurred during file deletion');
        }
    }
});
exports.deleteFileFromS3 = deleteFileFromS3;
/**
 * Custom error class for URL parsing issues
 */
class UrlParsingError extends Error {
    constructor(message) {
        super(message);
        this.name = 'UrlParsingError';
    }
}
/**
 * Helper function to extract file name from S3 URL
 * @param url S3 URL string
 * @returns File key in S3 bucket
 */
const getFileNameFromUrl = (url) => {
    try {
        const urlObj = new URL(url);
        return urlObj.pathname.substring(1); // Remove leading slash
    }
    catch (error) {
        if (error instanceof TypeError) {
            console.error('URL parsing error:', error.message);
            throw new UrlParsingError(`Invalid URL format: ${error.message}`);
        }
        else if (error instanceof Error) {
            console.error('Error extracting file name from URL:', error.message);
            throw new UrlParsingError(`URL processing error: ${error.message}`);
        }
        else {
            console.error('Unknown error during URL parsing:', error);
            throw new UrlParsingError('Unknown error occurred during URL parsing');
        }
    }
};
exports.getFileNameFromUrl = getFileNameFromUrl;
const S3UploadService = {
    uploadFileToS3: exports.uploadFileToS3,
    getSignedUrl: exports.getSignedUrl,
    deleteFileFromS3: exports.deleteFileFromS3,
    getFileNameFromUrl: exports.getFileNameFromUrl
};
exports.default = S3UploadService;
