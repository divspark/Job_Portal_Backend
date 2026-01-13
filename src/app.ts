import express, { Application } from 'express';
import { configDotenv } from 'dotenv';
import { connectDB } from './Lib/Utils/Connection';
import Route from './Routes/Index';
import logger from 'morgan';
import cors from "cors"

configDotenv();

const app: Application = express();
const port = process.env.PORT ?? 3000;

connectDB();

app.use(cors())
app.use(cors({ origin: "*" }))

// Configure morgan to log all requests in 'dev' format
app.use(
    logger('dev', {
        immediate: true // Log at the beginning of the request
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Backend is running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/v1', Route);

app.listen(port, () => {
    console.log(`Server is running on port http://127.0.0.1:${port}`);
});
