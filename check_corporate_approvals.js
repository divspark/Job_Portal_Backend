const mongoose = require('mongoose');

// Connect to MongoDB using the same connection string as the app
const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/job-portal';
console.log(`Connecting to: ${mongoUrl}`);

mongoose.connect(mongoUrl)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        return checkCorporateApprovals();
    })
    .catch((error) => {
        console.error('❌ MongoDB connection failed:', error.message);
        console.log('💡 Make sure MongoDB is running or check your connection string');
    });

async function checkCorporateApprovals() {
    try {
        // Import models
        const JobApplication = require('./build/Model/JobApplication').default;
        const TrainingApplication = require('./build/Model/TrainingApplication').default;

        console.log('\n🔍 Checking Job Applications with Corporate Review...');
        
        // Find job applications with corporate review
        const jobAppsWithCorporateReview = await JobApplication.find({
            corporateReview: { $exists: true, $ne: null }
        }).populate('jobId', 'jobTitle companyName').populate('applicantId', 'name email');

        console.log(`Found ${jobAppsWithCorporateReview.length} job applications with corporate review:`);
        
        jobAppsWithCorporateReview.forEach((app, index) => {
            console.log(`\n--- Job Application ${index + 1} ---`);
            console.log(`Application ID: ${app._id}`);
            console.log(`Job ID: ${app.jobId}`);
            console.log(`Job Title: ${app.jobId?.jobTitle || 'N/A'}`);
            console.log(`Company: ${app.jobId?.companyName || 'N/A'}`);
            console.log(`Applicant: ${app.applicantId?.name || 'N/A'} (${app.applicantId?.email || 'N/A'})`);
            console.log(`Status: ${app.status}`);
            console.log(`Corporate Review Status: ${app.corporateReview?.status}`);
            console.log(`Corporate Review Date: ${app.corporateReview?.reviewedAt}`);
            console.log(`Corporate Review Notes: ${app.corporateReview?.notes || 'None'}`);
        });

        console.log('\n🔍 Checking Training Applications with Corporate Review...');
        
        // Find training applications with corporate review
        const trainingAppsWithCorporateReview = await TrainingApplication.find({
            corporateReview: { $exists: true, $ne: null }
        }).populate('trainingId', 'title').populate('applicantId', 'name email');

        console.log(`Found ${trainingAppsWithCorporateReview.length} training applications with corporate review:`);
        
        trainingAppsWithCorporateReview.forEach((app, index) => {
            console.log(`\n--- Training Application ${index + 1} ---`);
            console.log(`Application ID: ${app._id}`);
            console.log(`Training ID: ${app.trainingId}`);
            console.log(`Training Title: ${app.trainingId?.title || 'N/A'}`);
            console.log(`Applicant: ${app.applicantId?.name || 'N/A'} (${app.applicantId?.email || 'N/A'})`);
            console.log(`Status: ${app.status}`);
            console.log(`Corporate Review Status: ${app.corporateReview?.status}`);
            console.log(`Corporate Review Date: ${app.corporateReview?.reviewedAt}`);
            console.log(`Corporate Review Notes: ${app.corporateReview?.notes || 'None'}`);
        });

        // Summary
        console.log(`\n📊 SUMMARY:`);
        console.log(`Job Applications with Corporate Review: ${jobAppsWithCorporateReview.length}`);
        console.log(`Training Applications with Corporate Review: ${trainingAppsWithCorporateReview.length}`);
        
        if (jobAppsWithCorporateReview.length > 0) {
            console.log(`\n✅ Job IDs with corporate-reviewed applications:`);
            const jobIds = [...new Set(jobAppsWithCorporateReview.map(app => app.jobId?.toString()))];
            jobIds.forEach(jobId => console.log(`  - ${jobId}`));
        }
        
        if (trainingAppsWithCorporateReview.length > 0) {
            console.log(`\n✅ Training IDs with corporate-reviewed applications:`);
            const trainingIds = [...new Set(trainingAppsWithCorporateReview.map(app => app.trainingId?.toString()))];
            trainingIds.forEach(trainingId => console.log(`  - ${trainingId}`));
        }

        // Check for applications with specific corporate review statuses
        console.log(`\n🔍 Checking by Corporate Review Status...`);
        
        const approvedByCorporate = await JobApplication.find({
            'corporateReview.status': 'approved'
        }).countDocuments();
        
        const rejectedByCorporate = await JobApplication.find({
            'corporateReview.status': 'rejected'
        }).countDocuments();
        
        const holdByCorporate = await JobApplication.find({
            'corporateReview.status': 'hold'
        }).countDocuments();
        
        console.log(`Job Applications - Corporate Review Status:`);
        console.log(`  - Approved: ${approvedByCorporate}`);
        console.log(`  - Rejected: ${rejectedByCorporate}`);
        console.log(`  - Hold: ${holdByCorporate}`);

    } catch (error) {
        console.error('❌ Error checking corporate approvals:', error);
    } finally {
        mongoose.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}
