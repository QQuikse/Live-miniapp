const tg = window.Telegram.WebApp;
tg.ready();
tg.expand(); // Разворачивает приложение на весь экран[reference:11]

const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

// Адаптация под экран
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Символы для разной «глубины» (яркости) сердца
const chars = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'];

// Функция для получения точки на поверхности 3D-сердца
function heart3D(t) {
  // Параметрическое уравнение сердца
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
  // Добавляем глубину (z) для 3D-эффекта
  const z = Math.sin(t * 2) * 2; 
  return { x, y, z };
}

let time = 0;

function drawHeart() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '16px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const scale = Math.min(canvas.width, canvas.height) / 45;

  // Пульсация (биение)
  const pulse = 1 + Math.sin(time * 0.1) * 0.08; // Эффект «lub-dub»
  time++;

  // Рисуем сердце, проходя по точкам
  for (let t = 0; t < Math.PI * 2; t += 0.02) {
    const point = heart3D(t);
    
    // Проекция 3D-точки на 2D-экран
    const screenX = centerX + point.x * scale * pulse;
    const screenY = centerY - point.y * scale * pulse;
    
    // Выбираем символ в зависимости от «глубины» (z)
    const charIndex = Math.floor(Math.map(point.z, -2, 2, 0, chars.length - 1));
    const char = chars[Math.max(0, Math.min(chars.length - 1, charIndex))];
    
    // Рисуем символ
    ctx.fillStyle = `hsl(${340 + point.z * 10}, 100%, ${60 + point.z * 10}%)`; // Оттенки розового/красного
    ctx.fillText(char, screenX, screenY);
  }

  requestAnimationFrame(drawHeart);
}

// Небольшой помощник для map
Math.map = function(value, inMin, inMax, outMin, outMax) {
  return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
};

drawHeart();

// (Опционально) Можно добавить реакцию на нажатие
canvas.addEventListener('click', () => {
  tg.HapticFeedback.impactOccurred('light'); // Виброотклик[reference:12]
  document.getElementById('message').textContent = '❤️ Я тебя люблю ❤️';
});