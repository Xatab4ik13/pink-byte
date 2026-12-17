export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <title>Не удалось загрузить страницу</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #121613; color: #f5f5f5; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #a9b0aa; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.75rem 1.5rem; font-weight: 600; border-radius: 999px; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #fafaf8; color: #121613; }
      .secondary { background: transparent; color: #f5f5f5; border-color: #3a403b; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Не удалось загрузить страницу</h1>
      <p>Возможно, сайт обновился или временно пропало соединение. Попробуйте обновить страницу.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Обновить страницу</button>
        <a class="secondary" href="/">На главную</a>
      </div>
    </div>
  </body>
</html>`;
}
