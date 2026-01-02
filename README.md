AI-Veyra: Context-Aware Reddit Intelligence

AI-Veyra is a Reddit application built on the Devvit platform. It leverages the Gemini 2.5 Flash model to provide high-latency, high-reasoning conversational intelligence. Unlike standard bots, Veyra uses a "Synthesis" loop to evaluate subreddit trends over time rather than just replying to individual comments.

🚀 Features

Real-time Triggers: Responds instantly to PostCreate and CommentCreate events.

Synthesis Job: A scheduled worker runs every 12 minutes to analyze recent interactions and update Veyra's "long-term memory" in Redis.

Persistent Memory: Uses Redis to track user interactions, sentiment, and relationship scores.

Gemini Integration: Seamlessly bridges Reddit data to Google AI Studio for natural language processing.

🛠 Tech Stack

Framework: Devvit (TypeScript/Reddit Native)

Intelligence: Gemini 2.5 Flash (via HTTP API)

Database: Reddit Redis (Internal)

Runtime: Devvit Managed Environment

📋 Configuration

To run AI-Veyra, you must configure the following setting in the Reddit App Settings:

gemini_api_key: A valid API key from Google AI Studio.

🏗 Installation

Clone the repository:

git clone [https://github.com/your-repo/ai-veyra.git](https://github.com/your-repo/ai-veyra.git)
cd ai-veyra


Install Devvit CLI:

npm install -g @devvit/cli


Log in to Reddit:

devvit login


Upload and Install:

devvit upload
devvit install r/[YourSubreddit]


🧠 Architecture: The Veyra Loop

Input: A CommentCreate event triggers a request to Gemini.

Context Retrieval: Veyra pulls the last 5 interactions with that user from Redis.

Reasoning: Gemini processes the prompt with the historical context.

Action: Veyra posts a reply and updates the interaction history in Redis.

Synthesis: Every 12 minutes, the veyra_synthesis_job summarizes all interactions to prevent memory bloat and refine Veyra's "personality."

📜 License

MIT License - See LICENSE for details."# Redd_Veyra" 
"# Reddit_veyra" 
"# Veyra_AI_Redd" 
