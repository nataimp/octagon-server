const TelegramBot = require("node-telegram-bot-api");

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error("Ошибка: не указан TELEGRAM_BOT_TOKEN");
  console.error("Укажи токен бота перед запуском.");
  process.exit(1);
}

const bot = new TelegramBot(token, {
  polling: true
});

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(chatId, "Привет, октагон!");
});

console.log("Telegram bot started");