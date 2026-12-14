# Contributing to AI Market Radar & Autonomous Job Hunter

Thanks for your interest! This is an open-source autonomous market-intelligence & lead-scoring engine built with Next.js, Supabase, and n8n.

## How to contribute

1. **Fork** the repository to your own GitHub account.
2. **Clone** your fork locally:

   ```powershell
   git clone https://github.com/Hurlas13/ai-market-radar.git
   cd ai-market-radar
   ```

3. **Install dependencies**:

   ```powershell
   npm install
   ```

4. **Configure** a local `.env.local` from `.env.example` (never commit real secrets).
5. **Run the local checks** before opening a pull request:

   ```powershell
   npm run validate:workflows   # validates all 4 n8n workflow JSONs
   npm run typecheck            # tsc --noEmit
   npm run lint                 # ESLint
   npm run build                # Next.js production build
   ```

   All four must pass cleanly.
6. **Create a branch** for your change (`git checkout -b feature/your-feature`), make your change, and commit with a clear message.
7. **Push** your branch and open a pull request against `main` on `Hurlas13/ai-market-radar`.

## Areas for contribution

- Additional job board scrapers (LinkedIn, Indeed, Wellfound) in `n8n-workflows/`
- Slack / Discord webhook alerts for new leads
- Multi-LLM fallback routing in the n8n OpenAI nodes
- Supabase migration files under `supabase/migrations/`
- Improved Next.js dashboard components in `src/components/`

## Code of conduct

Please be respectful and constructive in issues and pull requests. By contributing, you agree that your contributions will be licensed under the MIT License.
