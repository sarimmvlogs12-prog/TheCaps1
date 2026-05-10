# The Caps Bot

Discord bot with XP, level, and leaderboard commands.

## Local run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file with your bot token:
   ```bash
   DISCORD_TOKEN=your_token_here
   ```
3. Start the bot:
   ```bash
   npm start
   ```

## Free deployment on Render

1. Push this project to GitHub.
2. Create a new Web Service on Render and connect the repository.
3. Render will use `render.yaml` automatically.
4. Add the environment variable `DISCORD_TOKEN` in Render.
5. Deploy.

The bot includes a small HTTP server so Render can keep the service alive.

## Discord setup

1. Open the Discord Developer Portal: https://discord.com/developers/applications and create a new Application.
2. In the Application, go to the **Bot** section and click **Add Bot**.
3. Enable the privileged intent **Message Content Intent** (and any other intents you need) in the Bot settings.
4. Copy the **TOKEN** and add it to your local `.env` (or set `DISCORD_TOKEN` in your host environment). See `.env.example`.
5. Invite the bot to your server using the OAuth2 -> URL Generator in the Portal. Select scopes `bot` and `applications.commands`, then pick permissions like `Send Messages`, `Read Message History`, and `Use External Emojis` as required. Use the generated URL to invite the bot.
6. Run the bot locally:
   ```bash
   npm install
   npm start
   ```

Notes:
- If you use the `MessageContent` intent, enable it in the Developer Portal and be aware it is a privileged intent that may require approval for larger bots.
- Ensure `DISCORD_TOKEN` is kept secret and never committed to source control.