const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/job-portal', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Import models
const JobApplication = require('./build/Model/JobApplication').default;
const TrainingApplication = require('./build/Model/TrainingApplication').default;

async function checkCorporateReviews() {
    try {
        console.log('🔍 Checking Job Applications...');
        const jobApps = await JobApplication.find({}).limit(5);
        
        console.log(`Found ${jobApps.length} job applications (showing first 5):`);
        jobApps.forEach((app, index) => {
            console.log(`\n--- Job Application ${index + 1} ---`);
            console.log(`ID: ${app._id}`);
            console.log(`Status: ${app.status}`);
            console.log(`Corporate Review:`, app.corporateReview);
            console.log(`Admin Review:`, app.adminReview);
            console.log(`Status History:`, app.statusHistory?.map(h => ({ status: h.status, stage: h.stage })));
        });

        console.log('\n🔍 Checking Training Applications...');
        const trainingApps = await TrainingApplication.find({}).limit(5);
        
        console.log(`Found ${trainingApps.length} training applications (showing first 5):`);
        trainingApps.forEach((app, index) => {
            console.log(`\n--- Training Application ${index + 1} ---`);
            console.log(`ID: ${app._id}`);
            console.log(`Status: ${app.status}`);
            console.log(`Corporate Review:`, app.corporateReview);
            console.log(`Admin Review:`, app.adminReview);
            console.log(`Status History:`, app.statusHistory?.map(h => ({ status: h.status, stage: h.stage })));
        });

        // Check for any applications with corporate review
        const jobAppsWithCorporateReview = await JobApplication.countDocuments({ corporateReview: { $exists: true, $ne: null } });
        const trainingAppsWithCorporateReview = await TrainingApplication.countDocuments({ corporateReview: { $exists: true, $ne: null } });
        
        console.log(`\n📊 Summary:`);
        console.log(`Job Applications with Corporate Review: ${jobAppsWithCorporateReview}`);
        console.log(`Training Applications with Corporate Review: ${trainingAppsWithCorporateReview}`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.disconnect();
    }
}

checkCorporateReviews();

