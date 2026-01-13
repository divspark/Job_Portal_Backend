import { Request, Response } from 'express';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import S3UploadService from '../../Lib/Utils/S3UploadService';
import path from 'path';

// Define custom interfaces for request types
interface FileUploadResult {
    fileUrl: string;
    fileName: string;
    mimeType: string;
}

// Define custom error types from S3UploadService
interface FileError extends Error {
    name: string;
    message: string;
}

/**
 * Controller function to upload a single file
 */
export const uploadSingleFile = async (
    req: Request<{ folder: string, role: string }, any, { file: Express.Multer.File }>,
    res: Response<Res<FileUploadResult>>
): Promise<void> => {
    try {
        if (!req.file) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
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
        } else if (fileType === 'application') {
            folderName = 'documents';
        }

        // If user is authenticated, add user ID to folder path
        if (req.User && req.User._id) {
            folderName = `${req.User._id}/${folderName}`;
        }

        // Upload to S3
        const fileUrl = await S3UploadService.uploadFileToS3(
            req.file,
            `${req.params.role}/${req.params.folder}/${folderName}`
        );
        const fileName = path.basename(fileUrl);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'File uploaded successfully',
            data: {
                fileUrl,
                fileName,
                mimeType: req.file.mimetype
            }
        });
    } catch (error: unknown) {
        console.error('File upload error:', error);

        if (error instanceof Error) {
            const fileError = error as FileError;
            if (fileError.name === 'FileUploadError') {
                res.status(ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: fileError.message
                });
            } else {
                res.status(ResponseCode.SERVER_ERROR).json({
                    status: false,
                    message: 'Failed to upload file'
                });
            }
        } else {
            res.status(ResponseCode.SERVER_ERROR).json({
                status: false,
                message: 'An unknown error occurred'
            });
        }
    }
};

/**
 * Controller function to delete a file
 */
export const deleteFile = async (req: Request, res: Response<Res<null>>): Promise<void> => {
    try {
        const { fileUrl } = req.body;

        if (!fileUrl) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'File URL is required'
            });
            return;
        }

        const fileName = S3UploadService.getFileNameFromUrl(fileUrl);
        await S3UploadService.deleteFileFromS3(fileName);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'File deleted successfully',
            data: null
        });
    } catch (error: unknown) {
        console.error('File deletion error:', error);

        if (error instanceof Error) {
            const fileError = error as FileError;
            if (fileError.name === 'FileDeletionError' || fileError.name === 'UrlParsingError') {
                res.status(ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: fileError.message
                });
            } else {
                res.status(ResponseCode.SERVER_ERROR).json({
                    status: false,
                    message: 'Failed to delete file'
                });
            }
        } else {
            res.status(ResponseCode.SERVER_ERROR).json({
                status: false,
                message: 'An unknown error occurred'
            });
        }
    }
};

const UploadController = {
    uploadSingleFile,
    deleteFile
};

export default UploadController;
