import express from 'express';
import cors from 'cors';
import { randomUUID } from "node:crypto";

const router = express.Router();

router.use(cors({
	origin: process.env.NODE_ENV === 'development' ? 'http://localhost:8080' : false,
	credentials: true
}));

router.use(express.json());

router.post("/create", (req, res) => {
	const newId = randomUUID();
	res.json({ id: newId });
});


export default router;