import { Request, Response } from 'express';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import CorporateModel from '../../Model/Corporate';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { CorporateProfileResponse } from '../../Lib/DataTypes/Responses/Corporate';

export const GetCorporateProfile = async (
    req: Request,
    res: Response<Res<CorporateProfileResponse>>
): Promise<void> => {
    try {
        const corporate = await CorporateModel.findById(req.User?._id).select(
            '-basicInformation.password'
        );

        if (!corporate) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate profile not found'
            });
            return;
        }

        const corporateAny = corporate as any;
        const response: any = {
            _id: corporate._id,
            basicInformation: {
                companyName: corporate.basicInformation.companyName,
                companyLogo: corporate.basicInformation.companyLogo,
                companyContactNumber: corporate.basicInformation.companyContactNumber,
                companyEmail: corporate.basicInformation.companyEmail,
                websiteURL: corporate.basicInformation.websiteURL,
                companyType: corporate.basicInformation.companyType,
                companyDescription: corporateAny.basicInformation.companyDescription
            },
            spocInformation: corporate.spocInformation,
            
            // Address & Location
            currentAddress: corporateAny.currentAddress,
            city: corporateAny.city,
            state: corporateAny.state,
            pincode: corporateAny.pincode,
            industryType: corporateAny.industryType,
            
            // Documents
            panCardNumber: corporateAny.panCardNumber,
            panCardFile: corporateAny.panCardFile,
            gstin: corporateAny.gstin,
            
            // Bank Details
            bankName: corporateAny.bankName,
            bankAccountNumber: corporateAny.bankAccountNumber,
            ifscCode: corporateAny.ifscCode,
            cancelledChequeImage: corporateAny.chequeOrStatementFile,
            
            // Status & Progress
            status: corporate.status,
            isVerified: corporateAny.isVerified,
            signupProgress: corporateAny.signupProgress,
            completedStages: corporateAny.completedStages,
            currentStage: corporateAny.currentStage,
            
            // System Fields
            role: "corporate",
            addedBy: corporateAny.addedBy,
            createdAt: corporate.createdAt,
            updatedAt: corporate.updatedAt
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Profile retrieved successfully',
            data: response
        });
    } catch (error) {
        dbError(error, res);
    }
};


