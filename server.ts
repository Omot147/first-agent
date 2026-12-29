import express from 'express';
import cors from 'cors';
import { agent } from './agent.ts';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(express.json());
app.use(cors({ origin: '*'}));

app.post('/generate', async (req, res) => {
    const { prompt, thread_id } = req.body;

    const result = await agent.invoke(
        {
            messages: [
                {
                    role: 'user',
                    content: prompt,
                },
            ],
        },
        { configurable: {thread_id: String(req.body.thread_id ?? "default"), },}
    );

    const rawContent = result.messages.at(-1)?.content ?? "";
const reply = Array.isArray(rawContent)
  ? rawContent.map((block: any) => block.text ?? "").join("")
  : String(rawContent);

res.json({ reply });
});

app.listen(PORT, () => {
    console.log(`Agent API listening on ${PORT}`);
})
