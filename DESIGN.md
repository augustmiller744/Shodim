# Сходим · дизайн-система

Афиша помогает выбрать показ, карточка события отвечает на вопросы о месте, времени и цене. На телефоне приоритет у карточек и нижней навигации. От 760 px афиша раскрывается в сетку, обложка события и описание располагаются рядом.

[UI-kit «Сходим» в Figma](https://www.figma.com/design/9E80sH7cd0UXtMyn2W7K3Q/Shodim?node-id=220-43769) · [цвета](https://www.figma.com/design/9E80sH7cd0UXtMyn2W7K3Q/Shodim?node-id=281-54211) · [макет афиши](https://www.figma.com/design/9E80sH7cd0UXtMyn2W7K3Q/Shodim?node-id=40-205) · [карточка события](https://www.figma.com/design/9E80sH7cd0UXtMyn2W7K3Q/Shodim?node-id=40-850).

## Токены

Источник — переменные и текстовые стили UI-kit, сверенные 11 декабря 2026 года. Код использует `@theme` в `app/globals.css`. Изменение токена применяется к утилитам Tailwind и обычным CSS-классам.

| Токен CSS | Значение | Стиль в UI-kit |
| --- | --- | --- |
| `--color-canvas` | #FBFAFA | colour/surface/screen |
| `--color-surface` | #FFFFFF | colour/surface/card |
| `--color-quiet` | #F2EFF1 | colour/surface/muted |
| `--color-muted` | #F3E6EC | colour/surface/assistant |
| `--color-poster` | #38242E | colour/surface/poster |
| `--color-error-surface` | #F9EAEC | colour/surface/error |
| `--color-scrim` | #1717194D | colour/surface/scrim |
| `--color-ink`, `--color-secondary` | #171719, #6B676E | colour/text/primary, colour/text/secondary |
| `--color-primary`, `--color-primary-hover` | #171719, #38242E | colour/action/primary, colour/action/pressed |
| `--color-on-primary`, `--color-accent` | #FFFFFF, #863B59 | colour/text/inverse, colour/text/accent |
| `--color-danger`, `--color-success` | #9C3441, #29654E | colour/text/error, colour/text/success |
| `--color-line` | #DDD4DB | colour/border/default |
| `--font-sans` | Manrope, системная замена Segoe UI или Arial | font/family |
| `--text-display` | 32/39 px, 400 | type/display |
| `--text-heading` | 26/32 px, 600 | type/heading |
| `--text-title` | 18/24 px, 600 | type/subheading |
| `--text-body` | 15/21 px, 400 | type/body |
| `--text-label` | 15/20 px, 600 | type/label |
| `--text-caption` | 12/17 px, 500 | type/small |
| `--text-micro` | 10/14 px, 700 | type/micro |
| `--text-error-title` | 24/32 px, 600 | font/error-title |
| `--spacing` | шаг 4 px, основные интервалы 4, 8, 12, 16, 24 и 32 px | space/scale |
| `--spacing-panel` | 20 px | space/role/panel-inset |
| `--radius-small`, `--radius-control`, `--radius-card`, `--radius-sheet`, `--radius-pill` | 8, 16, 16, 24 и 32 px | radius/scale, radius/role/button-corner |

Локальный файл Manrope поставляется с лицензией SIL OFL в `public/shodim/fonts/`. В веб-версии заголовок афиши при широком окне растёт до 48 px (`--text-desktop-display`), чтобы сохранять иерархию над тремя колонками. Размер текста поля ввода 16 px (`--text-input`) позволяет вводить текст без автоматического увеличения на iOS. Круглые кнопки используют `--radius-round` (50%). Эти три значения — дополнения веб-версии. Карточки отделяются границей или свободным пространством.

## Сборка экранов

- Используй Brand, AppIcon, ShowCard и Button. Цена приходит из поля события price. При переходе в карточку сохраняй дату и обратный маршрут.
- У загрузки есть текстовый статус и скелетон в форме ожидаемого содержимого. Пустая подборка объясняет отсутствие показов. Ошибка предлагает повторную попытку. Ссылка из демонстрационного состояния возвращает обычную загрузку данных.
- На 375 px поля равны 20 px. Горизонтальная прокрутка допустима внутри карусели и календаря. На 768 и 1440 px общий контейнер ограничен 1180 px.
- Не задавай прямые значения цвета, размера текста, радиуса и тени в компонентах. Используй токены, новую роль сначала опиши в таблице.
- Не делай кликабельные div. Переход оформляй ссылкой, локальное действие — кнопкой. У кнопки только с иконкой должно быть доступное имя.
- Не кодируй ошибку только цветом. Добавь текст и доступное следующее действие.
- Не скрывай переполнение у всей страницы, чтобы замаскировать сломанную сетку. Длинные названия переносятся, треки сетки могут сжиматься.
- Изменения стиля уже собранного второго экрана сопровождай обновлением токена или этого документа.
