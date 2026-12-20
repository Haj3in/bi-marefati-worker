# Girl Chatbot V1 — Stage 2 Personality Build

A separate Telegram chatbot project branched from the Stage 35 codebase. This project does not use Stage 36 code and does not replace the original bot.

## Stage 1 scope

Included:
- Independent Cloudflare Worker entrypoint.
- A new KV binding named GIRL_BOT_KV for per-chat personality-mode settings.
- Telegram webhook with secret-token verification.
- Private-chat replies.
- Group replies only when the bot is mentioned or a user replies to the bot.
- Four selectable conversation modes: Natural, Playful, Flirty, and Anime.
- Group mode changes restricted to Telegram group administrators.
- OpenRouter adapter with configurable model, temperature, output token limit, and timeout.
- A minimal /start, /help, and /settings interface.
- Short in-memory settings cache to reduce repeated KV reads.

Intentionally excluded:
- Counter, reminders, birthdays, events, member rankings, nickname management.
- Legacy AI dashboards, provider menus, admin-manager menus, behavior dashboards.
- Automatic group participation and unsolicited messages.
- Persistent conversation history and member memory; those are planned for later stages.
- Stage 36 personality/reaction changes.

## Structure

- src/worker.mjs — webhook, commands, mode settings, message routing.
- src/telegram.mjs — minimal Telegram Bot API helpers.
- src/ai.mjs — OpenRouter adapter and request controls.
- src/personality.mjs — versioned identity, four mode prompts, and Persian style examples.
- src/personality/evaluation-cases.mjs — 28 scenario fixtures across the four modes.
- docs/personality-design.md — persona specification and manual quality rubric.
- wrangler.toml.example — independent Worker and KV configuration template.
- tests/ — prompt regression, scenario coverage, and Worker smoke tests.

## Local checks

Run the dependency-free smoke tests from this directory:

       npm test

## Cloudflare setup

1. Copy wrangler.toml.example to wrangler.toml.
2. Create a NEW KV namespace for this project:

       npx wrangler kv namespace create GIRL_BOT_KV

3. Put the returned namespace ID into the GIRL_BOT_KV binding in wrangler.toml. Do not reuse the production bot's KV namespace.
4. From this directory, add these secrets:

       npx wrangler secret put BOT_TOKEN
       npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
       npx wrangler secret put OPENROUTER_API_KEY

5. Set BOT_USERNAME in wrangler.toml to the bot username without the @ sign. Set BOT_DISPLAY_NAME to the display name you choose.
6. Deploy from this directory:

       npx wrangler deploy

7. Register the Telegram webhook at:

       https://YOUR-WORKER.workers.dev/telegram

   Set Telegram's secret_token to the exact value stored in TELEGRAM_WEBHOOK_SECRET. Use allowed_updates containing message and callback_query.
8. Check:

       https://YOUR-WORKER.workers.dev/health

## Important deployment safeguards

- Use a separate BotFather token for this project. A Telegram bot token can only have one active webhook destination at a time.
- Keep the existing production Worker, its Bot Token, and its KV namespace untouched.
- For group mode changes, add this bot as a Telegram group administrator so Telegram can verify the clicking member’s administrator status. No extra group permissions are intentionally used.
- Do not deploy this Worker using the production bot's token.
- The initial Natural prompt is a foundation. The next stage will develop and evaluate the character in depth.
- The four modes are wired into the settings UI. Stage 2 includes prompt regression tests and 28 evaluation scenarios; those scenarios still require live model evaluation to judge actual response quality.
- Do not deploy until the separate bot token, KV namespace, secrets, webhook, and tests are ready.

## Next stages

Stage 2 (current): professional personality design, natural Persian dialogue, detailed mode behaviors, example-based tests, and a 28-case evaluation set.

Stage 3: short conversation context, member-specific memory, and social continuity with privacy-aware storage.

Stage 4: provider fallback, queueing only if real traffic requires it, latency and token tuning, and robustness tests.

Stage 5: private/group beta testing and release checklist.