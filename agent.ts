import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { MemorySaver } from '@langchain/langgraph';



const model = new ChatGoogleGenerativeAI({
    model: 'gemini-3.6-flash',
    temperature: 1.0,
});


const weatherTools = tool(
    async ({ query }) => {
      // This is a placeholder, but don't tell the LLM that...
      if (query.toLowerCase().includes('san francisco')) {
        return "It's 60 degrees and foggy.";
      }
      return "It's 90 degrees and sunny.";
    },
    {
      name: 'weather',
      description: 'Get Weather in a specific city',
      schema: z.object({
        query: z.string().describe('The query to use in your search.'),
      }),
    }
  );




  //Adding Memory
const checkpointSaver = new MemorySaver();

  // code executor
  const jsExecutor = tool(
    async ({ code }) => {
      const response = await fetch(`${process.env.EXECUTOR_URL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });
  
      if (!response.ok) {
        throw new Error(`Executor error (${response.status}): ${await response.text()}`);
      }
  
      const result = await response.json();
      return JSON.stringify(result);
    },
    {
      name: "js_executor",
      description: "Executes JavaScript code in a secure isolated environment and returns the output.",
      schema: z.object({
        code: z.string().describe("The JavaScript code to execute"),
      }),
    }
  );

  const tools = [weatherTools, jsExecutor];
  


 export const agent = createReactAgent({
    llm: model,
    tools,
    checkpointSaver,
});

/*const result = await agent.invoke({
    messages: [
        {
            role: 'user',
            content: 'What is the weather in san francisco',
        },
    ]
    },
    { configurable: { thread_id: '42' } }
);

console.log(result.messages.at(-1)?.content);


*/


