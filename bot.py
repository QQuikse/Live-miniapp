import asyncio
import os
from aiohttp import web
from aiogram import Bot, Dispatcher, types
from aiogram.types import WebAppInfo
from aiogram.utils.web_app import safe_parse_webapp_init_data
from aiogram.filters import Command
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL") # Ваша HTTPS-ссылка на фронтенд

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

# Раздача статики (фронтенда) через aiohttp
async def handle_index(request):
    return web.FileResponse('./webapp/index.html')

async def handle_static(request):
    # Простейший обработчик для статики (в реальном проекте лучше использовать aiohttp.static)
    path = request.match_info['path']
    return web.FileResponse(f'./webapp/{path}')

# Команда /start с кнопкой запуска Mini App
@dp.message(Command("start"))
async def start(message: types.Message):
    web_app = WebAppInfo(url=WEBAPP_URL)
    keyboard = types.ReplyKeyboardMarkup(
        keyboard=[[types.KeyboardButton(text="Открыть ❤️", web_app=web_app)]],
        resize_keyboard=True
    )
    await message.answer("Нажми на кнопку, чтобы открыть...", reply_markup=keyboard)

# Пример проверки initData (для безопасности, если понадобится)
async def validate_init_data(request):
    data = await request.post()
    init_data = data.get('_auth')
    if not init_data:
        return web.json_response({"error": "No initData"}, status=400)
    
    try:
        # Проверка подписи через aiogram[reference:15]
        parsed = safe_parse_webapp_init_data(token=BOT_TOKEN, init_data=init_data)
        return web.json_response({"user": parsed.user.id})
    except Exception as e:
        return web.json_response({"error": str(e)}, status=403)

async def main():
    # Настройка веб-сервера
    app = web.Application()
    app.router.add_get('/', handle_index)
    app.router.add_get('/{path:.*}', handle_static) # Для style.css, app.js и т.д.
    app.router.add_post('/validate', validate_init_data)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8080) # Порт 8080
    await site.start()
    print("Веб-сервер запущен на порту 8080")

    # Запуск бота
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())