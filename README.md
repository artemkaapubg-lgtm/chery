# Cherry — сайт салона красоты

Статический сайт салона красоты Cherry (Красногорск, 50 лет Октября, 2с2).

- Прод: https://cherry.vyssoo.ru/
- Хостинг: Cloudflare Worker chery (assets) + custom domain cherry.vyssoo.ru
- Зеркало исходников: C:\Users\MVVVX\Desktop\DSH_WRKSP\chery

## Структура

- index.html — главная (услуги, работы, мастера, контакты)
- prices (prices.html) — прайс-лист
- legal/ — политика, согласия, оферта, реквизиты
- ssets/ — css, js, шрифты, изображения (avif/webp)
- obots.txt, sitemap.xml, site.webmanifest

## Деплой

Сайт собирается как статика и заливается в Cloudflare Worker (assets). Канонические URL и sitemap указывают на https://cherry.vyssoo.ru.