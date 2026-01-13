import {
    S3Client,
    PutObjectCommand,
    PutObjectCommandInput,
    S3ServiceException
} from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { configDotenv } from 'dotenv';

configDotenv();
// S3 client configuration
const s3Client = new S3Client({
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
    constructor(message: string) {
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
const storage = multer.memoryStorage();
export const upload = multer({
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
        } else {
            callback(
                new Error('Invalid file type. Only JPG, PNG, GIF, PDF and DOC files are allowed.')
            );
        }
    }
});

/**
 * Upload file to S3 from a buffer or local file
 * @param file File object with buffer or path
 * @param folderName Optional folder name in the S3 bucket
 * @returns URL of the uploaded file
 */
export const uploadFileToS3 = async (
    file: { buffer?: Buffer; path?: string; mimetype: string; originalname: string },
    folderName = 'uploads'
): Promise<string> => {
    try {
        // Generate a unique filename to prevent overwrites
        const fileExtension = path.extname(file.originalname);
        const fileName = `${folderName}/${uuidv4()}${fileExtension}`;

        // Get file content - either from buffer or file path
        let fileContent: Buffer;
        if (file.buffer) {
            fileContent = file.buffer;
        } else if (file.path) {
            fileContent = fs.readFileSync(file.path);
        } else {
            throw new FileUploadError('File buffer or path is required');
        }

        // Set up the upload parameters
        const params: PutObjectCommandInput = {
            Bucket: bucketName,
            Key: fileName,
            Body: fileContent,
            ContentType: file.mimetype,
            ACL: 'public-read' // Make the file publicly accessible
        };

        // Upload to S3
        await s3Client.send(new PutObjectCommand(params));

        // Generate and return the file URL
        return `https://${bucketName}.s3.amazonaws.com/${fileName}`;
    } catch (error) {
        if (error instanceof FileUploadError) {
            console.error('File preparation error:', error.message);
            throw error;
        } else if (error instanceof S3ServiceException) {
            console.error('AWS S3 service error:', error.name, error.message);
            throw new FileUploadError(`S3 service error: ${error.message}`);
        } else if (error instanceof Error) {
            console.error('Error uploading file to S3:', error.message);
            throw new FileUploadError(`Upload failed: ${error.message}`);
        } else {
            console.error('Unknown error during file upload:', error);
            throw new FileUploadError('Unknown error occurred during file upload');
        }
    }
};

/**
 * Custom error class for URL generation issues
 */
class SignedUrlError extends Error {
    constructor(message: string) {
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
export const getSignedUrl = async (fileName: string, expiryTime = 3600): Promise<string> => {
    try {
        const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName
        });

        return await getSignedUrl(s3Client, command, { expiresIn: expiryTime });
    } catch (error) {
        if (error instanceof S3ServiceException) {
            console.error('AWS S3 service error during URL signing:', error.name, error.message);
            throw new SignedUrlError(`S3 service error: ${error.message}`);
        } else if (error instanceof Error) {
            console.error('Error generating signed URL:', error.message);
            throw new SignedUrlError(`Failed to generate signed URL: ${error.message}`);
        } else {
            console.error('Unknown error during URL signing:', error);
            throw new SignedUrlError('Unknown error occurred during URL signing');
        }
    }
};

/**
 * Custom error class for file deletion issues
 */
class FileDeletionError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'FileDeletionError';
    }
}

/**
 * Delete file from S3
 * @param fileName Name of the file to delete
 */
export const deleteFileFromS3 = async (fileName: string): Promise<void> => {
    try {
        const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
        await s3Client.send(
            new DeleteObjectCommand({
                Bucket: bucketName,
                Key: fileName
            })
        );
    } catch (error) {
        if (error instanceof S3ServiceException) {
            console.error('AWS S3 service error during deletion:', error.name, error.message);
            throw new FileDeletionError(`S3 service error: ${error.message}`);
        } else if (error instanceof Error) {
            console.error('Error deleting file from S3:', error.message);
            throw new FileDeletionError(`Failed to delete file: ${error.message}`);
        } else {
            console.error('Unknown error during file deletion:', error);
            throw new FileDeletionError('Unknown error occurred during file deletion');
        }
    }
};

/**
 * Custom error class for URL parsing issues
 */
class UrlParsingError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'UrlParsingError';
    }
}

/**
 * Helper function to extract file name from S3 URL
 * @param url S3 URL string
 * @returns File key in S3 bucket
 */
export const getFileNameFromUrl = (url: string): string => {
    try {
        const urlObj = new URL(url);
        return urlObj.pathname.substring(1); // Remove leading slash
    } catch (error) {
        if (error instanceof TypeError) {
            console.error('URL parsing error:', error.message);
            throw new UrlParsingError(`Invalid URL format: ${error.message}`);
        } else if (error instanceof Error) {
            console.error('Error extracting file name from URL:', error.message);
            throw new UrlParsingError(`URL processing error: ${error.message}`);
        } else {
            console.error('Unknown error during URL parsing:', error);
            throw new UrlParsingError('Unknown error occurred during URL parsing');
        }
    }
};

const S3UploadService = {
    uploadFileToS3,
    getSignedUrl,
    deleteFileFromS3,
    getFileNameFromUrl
};

export default S3UploadService;
