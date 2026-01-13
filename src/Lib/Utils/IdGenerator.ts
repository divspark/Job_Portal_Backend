import RecruiterModel from '../../Model/Recruiter';

export const generateUniqueRecruiterId = async (
    firstName: string,
    lastName: string,
    length: number = 6
): Promise<string> => {
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = lastName.charAt(0).toUpperCase();
    const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let recruiterId: string;
    let isUnique = false;

    do {
        // Generate random part
        let randomStr = '';
        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            randomStr += characters[randomIndex];
        }

        // Combine with prefix and initials
        recruiterId = `REC${firstInitial}${lastInitial}${randomStr}`;

        // Check if the generated ID already exists in the database
        const existingRecruiter = await RecruiterModel.findOne({ recruiterId }).lean();
        isUnique = !existingRecruiter; // Unique if no recruiter exists with this ID
    } while (!isUnique);

    return recruiterId;
};
