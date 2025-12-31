import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.use(express.json());


// Routes

app.use('/auth', authRoutes)
app.use('/users', userRoutes)
//hacer una api rest de usuarios






export default app