BLUEMATE demo site (static files, no server code) - mobile / Telegram Mini App ready

/               demo hub
/bingo/         BLUEMATE Bingo   -> use as the Telegram Mini App (BotFather: Main App URL)
/finance/       BLUEMATE app     -> Telegram bot menu button URL
/studio/        BLUEMATE Studio  -> admin console (desktop first, responsive)

Each page: viewport meta + safe-area insets, full-height layout, Telegram WebApp SDK
(ready, expand, header/background colour, vertical-swipe lock), KO/EN toggle
(default follows Telegram or browser language).
Deploy: upload this folder to Vercel / Netlify / Cloudflare Pages.
