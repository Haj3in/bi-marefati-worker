# Girl Chatbot V1 — Stage 3: Gemini + Model Management

A separate Telegram chatbot project branched from the Stage 35 codebase. This project does not use Stage 36 code and does not replace the original bot.

## Stage 3 additions

- Google Gemini Developer API integration using the REST generateContent endpoint.
- OpenRouter remains available as an optional second provider.
- Provider choice is stored per chat: Gemini or OpenRouter.
- Model choice is stored per chat and survives Worker restarts.
- /settings provides personality, provider, and model controls.
- /models opens the current provider's model catalog.
- /refreshmodels fetches the latest catalog from the selected provider.
- Telegram inline buttons support model selection and pagination.
- Gemini models are filtered to those that explicitly support generateContent.
- OpenRouter models are filtered for text-output chat-completions support; free and priced models are marked separately.
- Provider model catalogs are cached in the project's own KV namespace to avoid fetching the catalog on every menu opening.
- /health reports configured provider availability without exposing credentials.

## AI provider defaults

The example configuration starts with:

- Provider: gemini
- Model: gemini-3.8-flash
- Optional second provider: openrouter
- OpenRouter default model: openrouter/free

The Gemini model list is obtained from Google's GET /v1beta/models endpoint. Only entries whose supportedGenerationMethods include generateContent are offered, because this Worker currently uses that generation method. The model metadata's baseModelId is used as the model ID when available.

The OpenRouter catalog is obtained from GET /api/v1/models?output_modalities=text&limit=300 and narrowed to models that expose the chat-completions endpoint.

A model appearing in a provider's catalog does not guarantee that the account/key is entitled to call it, that it is currently available, or that it is free. Google account tier and model-specific eligibility still apply. OpenRouter paid models can incur charges; the model menu marks zero-priced catalog entries with 🆓 and priced entries with 💳.

## Required Cloudflare secrets

Required for the default Gemini setup:

    npx wrangler secret put BOT_TOKEN
    npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
    npx wrangler secret put GEMINI_API_KEY

Optional, only when you want to switch to OpenRouter:

    npx wrangler secret put OPENROUTER_API_KEY

Keep credentials in Cloudflare Worker Secrets. Do not put keys in wrangler.toml, source files, GitHub commits, or Telegram messages.

## Cloudflare setup

1. Copy wrangler.toml.example to wrangler.toml.
2. Create a NEW KV namespace for this project:

       npx wrangler kv namespace create GIRL_BOT_KV

3. Put the returned namespace ID into the GIRL_BOT_KV binding in wrangler.toml. Do not reuse the production bot's KV namespace.
4. Set BOT_USERNAME to the new bot's username without @.
5. Add the required Worker secrets shown above.
6. Optionally add the OpenRouter secret if you want both providers available.
7. Deploy from this directory:

       npx wrangler deploy

8. Register the Telegram webhook at:

       https://YOUR-WORKER.workers.dev/telegram

   Set Telegram's secret_token to the exact value stored in TELEGRAM_WEBHOOK_SECRET. Use allowed_updates containing message and callback_query.
9. Check:

       https://YOUR-WORKER.workers.dev/health

## Telegram controls

- /start — welcome message and quick access to the four personality modes.
- /settings — change personality mode, AI provider, and open the model selector.
- /models — open the current provider's model list (uses the cached catalog when available).
- /refreshmodels — fetch a fresh model catalog from the selected provider.
- The model selector displays eight entries per page.
- In groups, configuration changes are restricted to Telegram group administrators. For Telegram to verify other users' administrator status, add the bot itself as a group administrator. No extra group permissions are intentionally used.

## Personality

The female character is a fictional adult persona named رُزا by default. The four modes remain:
- Natural
- Playful
- Flirty
- Anime

The personality prompt, examples, and 28 evaluation scenarios from Stage 2 are retained.

## Existing scope and exclusions

Intentionally excluded:
- Counter, reminders, birthdays, events, member rankings, nickname management.
- Legacy AI dashboards, provider menus unrelated to this project, admin-manager menus.
- Automatic group participation and unsolicited messages.
- Persistent conversation history and member memory; planned for later work.
- Stage 36 personality/reaction changes.

## Local checks

Run tests from this directory:

       npm test

The tests use mocked provider responses. They do not consume Gemini/OpenRouter quota and do not prove that your actual API key or Telegram token is live and valid.

## Deployment safeguards

- Use a separate BotFather token for this project. A Telegram bot token can only have one active webhook destination at a time.
- Keep the existing production Worker, its Bot Token, and its KV namespace untouched.
- Do not deploy this Worker using the production bot's token or KV.
- Do not share API keys in GitHub or chat.
- The model catalog is cached in the dedicated KV namespace; use /refreshmodels to update it on demand.

## Next stages

Stage 2: professional personality design, natural Persian dialogue, and a 28-case evaluation set.

Stage 3 (current): Gemini and OpenRouter adapters, provider selection, persistent model selection, live model catalogs, and refresh/pagination controls.

Stage 4: short conversation context, member-specific memory, and social continuity with privacy-aware storage.

Stage 5: provider fallback, queueing only if real traffic requires it, latency and token tuning, and robustness tests.

Stage 6: private/group beta testing and release checklist.
