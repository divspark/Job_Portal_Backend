const mongoose = require('mongoose');
const TrainerModel = require('./build/Model/Trainer.js').default;
const SkillModel = require('./build/Model/Skill.js').default;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/job-portal', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

async function debugTrainerExpertise() {
    try {
        console.log('🔍 Debugging trainer expertise areas...');
        
        // Find a trainer with expertise areas
        const trainer = await TrainerModel.findOne({ 
            expertiseAreas: { $exists: true, $ne: [] } 
        });
        
        if (!trainer) {
            console.log('❌ No trainer found with expertise areas');
            return;
        }
        
        console.log('✅ Found trainer:', trainer.name);
        console.log('📊 Raw expertiseAreas:', trainer.expertiseAreas);
        console.log('📊 Type of first expertise area:', typeof trainer.expertiseAreas[0]);
        
        // Try to populate expertise areas
        const populatedTrainer = await TrainerModel.findById(trainer._id)
            .populate('expertiseAreas', 'skillName isActive');
            
        console.log('📊 Populated expertiseAreas:', populatedTrainer.expertiseAreas);
        
        // Check if skills exist
        if (trainer.expertiseAreas.length > 0) {
            const firstSkillId = trainer.expertiseAreas[0];
            console.log('🔍 Looking for skill with ID:', firstSkillId);
            
            const skill = await SkillModel.findById(firstSkillId);
            console.log('📊 Found skill:', skill);
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}

debugTrainerExpertise();
