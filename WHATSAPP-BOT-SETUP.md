# WhatsApp AI auto-reply: setup guide

When a visitor clicks **Get in touch**, WhatsApp opens with a ready-written message. When they press send,
Meta forwards it to `netlify/functions/whatsapp.js`, which asks Claude for a reply and sends it back.
The bot always says it is an automated assistant, and tells people Abishek will reply personally.

## Before you start (read this)

- **The number.** A number connected to the WhatsApp Cloud API generally can't be used in the normal
  WhatsApp app at the same time. Use a separate number for the bot, or check whether Meta's
  "coexistence" option is available for +91 98841 97299 in your account. If you connect the number
  without it, you will stop receiving chats on your phone.
- **The button.** `index.html` opens a chat with `919884197299`. If you use a different number for the bot,
  change that number in the "Get in touch" link.
- **Costs.** You pay for Claude API usage, and Meta may charge for some message types. Check Meta's
  current WhatsApp pricing.
- **You will not see the chats** in your phone's WhatsApp unless coexistence is on. The function logs
  (Netlify, Logs, Functions) show errors only, not conversations.

## Steps

1. **Put the site on Netlify from GitHub** (drag-and-drop does not deploy functions reliably).
   Push this folder to your repository, then in Netlify choose *Add new site, Import an existing project*.
   `netlify.toml` already sets the publish folder and the functions folder.
2. **Create the Meta app.** Go to developers.facebook.com, *Create app*, type *Business*,
   and add the **WhatsApp** product.
3. **WhatsApp, API Setup.** Note the **Phone number ID**. Add and verify the number you want the bot to use.
   While testing, Meta's free test number works for up to 5 verified recipient numbers.
4. **Make a permanent access token.** In Meta Business Settings, *System users*, create one, give it the app,
   and generate a token with `whatsapp_business_messaging` and `whatsapp_business_management`.
   (The temporary token on the API Setup page expires after about a day.)
5. **App secret.** *App settings, Basic*, copy **App secret**.
6. **Add environment variables in Netlify** (*Site configuration, Environment variables*):

   | Name | Value |
   |---|---|
   | `VERIFY_TOKEN` | any secret phrase you invent |
   | `APP_SECRET` | the app secret from step 5 |
   | `WHATSAPP_TOKEN` | the permanent token from step 4 |
   | `PHONE_NUMBER_ID` | the ID from step 3 |
   | `ANTHROPIC_API_KEY` | your Claude API key from console.anthropic.com |

   Never put these values in the repository or on the website. Then redeploy.
7. **Connect the webhook.** In Meta, *WhatsApp, Configuration, Webhook, Edit*:
   - Callback URL: `https://YOUR-SITE.netlify.app/whatsapp-webhook`
   - Verify token: the same `VERIFY_TOKEN`
   - Click *Verify and save*, then subscribe to the **messages** field.
8. **Test.** Send a message to the bot's number from your own phone and check that it answers.

## Changing what the bot says

Edit `SYSTEM_PROMPT` at the top of `netlify/functions/whatsapp.js`. It only knows what is written there.
Each message is answered on its own; the bot does not remember earlier messages in the same chat.
