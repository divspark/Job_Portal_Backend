import mongoose from "mongoose"

export const connectDB = (): void => {
	const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/job-portal';
	
	console.log(`Attempting to connect to MongoDB: ${mongoUrl}`);

	mongoose.connect(mongoUrl)
		.then(() => {
			console.log("✅ MongoDB connected successfully")
		})
		.catch((error) => {
			console.error("❌ MongoDB connection error:", error.message)
			console.log("⚠️  Server will continue without database connection for testing purposes")
			console.log("💡 To fix: Install MongoDB locally or set MONGO_URL to a cloud database")
		})
}