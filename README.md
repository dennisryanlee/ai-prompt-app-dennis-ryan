# AI Prompt Application

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm, yarn, pnpm, or bun

### Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   # or yarn install / pnpm install / bun install
   ```

2. **Environment Configuration**:
   The app requires an API key to communicate with the AI models. 
   First, copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and add your Hugging Face API key:
   ```env
   HF_TOKEN="your-huggingface-token-here"
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   # or yarn dev / pnpm dev / bun dev
   ```

4. **Launch the application**:
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack
- Next.js 15 (App Router)
- React 19
- React Bootstrap 5
- Hugging Face Inference API
- Lucide React (Icons)
- React Markdown
