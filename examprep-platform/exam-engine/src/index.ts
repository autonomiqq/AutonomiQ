import express, { Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());

app.get('/api/v1/exams/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'exam-engine' });
});

app.listen(Number(port), '0.0.0.0', () => {
    console.log(`Exam Engine microservice listening at http://0.0.0.0:${port}`);
});
