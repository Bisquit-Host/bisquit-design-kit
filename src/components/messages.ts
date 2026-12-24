/** Every word the components say themselves. Everything else comes from the product. */
const ru = {
	showPassword: "Показать пароль", hidePassword: "Скрыть пароль", cancel: "Отмена", close: "Закрыть", copy: "Скопировать", copied: "Скопировано", copyText: (text: string) => `Скопировать ${text}`, remove: "Удалить", removeItem: (name: string) => `Убрать ${name}`, add: "Добавить",
	noData: "нет данных", value: "Значение", time: "Время", asChart: "Показать графиком", asTable: "Показать таблицей", chartHelp: (title: string) => `${title}. Стрелки влево и вправо показывают значения.`,
	today: "Сегодня", yesterday: "Вчера", uploading: (percent: number) => `Загружается, ${percent}%`, conversation: "Переписка", newMessages: "Новые сообщения", you: "Вы", retry: "Не отправлено. Повторить", sending: "Отправляется", typing: (name: string) => `${name} печатает`,
	attach: "Прикрепить файлы", stop: "Остановить ответ", send: "Отправить", drop: "Отпустите, чтобы прикрепить", steps: (count: number) => `Шагов: ${count}`, allowed: "Вы разрешили", refused: "Вы отказали", refuse: "Не надо",
	left: (count: number) => `Осталось ${count}`, less: "Меньше", more: "Больше", search: "Поиск", choose: "Выберите", nothingFound: "Ничего не нашлось", showList: "Показать список", name: "Имя", namePlaceholder: "ИМЯ", valueOf: (name: string) => `Значение ${name}`, valuePlaceholder: "значение", nameTaken: (name: string) => `Имя ${name} уже есть`, digit: (index: number) => `Цифра ${index}`,
	previousMonth: "Предыдущий месяц", nextMonth: "Следующий месяц", unsaved: "Не сохранено", unsavedChanges: "Несохранённые изменения", reset: "Сбросить", save: "Сохранить",
	navigation: "Основная навигация", openNavigation: "Навигация", expandMenu: "Развернуть меню", collapseMenu: "Свернуть меню", account: (name: string) => `Аккаунт: ${name}`, path: "Путь", skippedSteps: "Показать пропущенные шаги", siblings: (name: string) => `Другие рядом с «${name}»`, menu: "Меню",
	selectAll: "Выбрать все", select: (name: string) => `Выбрать ${name}`, actions: "Действия", actionsFor: (name: string) => `Действия: ${name}`, selected: (count: number) => `Выбрано: ${count}`, clearSelection: "Снять выделение", previousPage: "Предыдущая страница", nextPage: "Следующая страница", pages: "Страницы", range: (from: number, to: number, total: number) => `${from}–${to} из ${total}`, back: "Назад", forward: "Вперёд", page: (number: number) => `Страница ${number}`,
};
export type Messages = typeof ru;
const en: Messages = {
	showPassword: "Show password", hidePassword: "Hide password", cancel: "Cancel", close: "Close", copy: "Copy", copied: "Copied", copyText: (text) => `Copy ${text}`, remove: "Delete", removeItem: (name) => `Remove ${name}`, add: "Add",
	noData: "no data", value: "Value", time: "Time", asChart: "Show as a chart", asTable: "Show as a table", chartHelp: (title) => `${title}. Left and right arrows read out the values.`,
	today: "Today", yesterday: "Yesterday", uploading: (percent) => `Uploading, ${percent}%`, conversation: "Conversation", newMessages: "New messages", you: "You", retry: "Not sent. Try again", sending: "Sending", typing: (name) => `${name} is typing`,
	attach: "Attach files", stop: "Stop the answer", send: "Send", drop: "Drop to attach", steps: (count) => `${count} steps`, allowed: "You allowed this", refused: "You said no", refuse: "No, don't",
	left: (count) => `${count} left`, less: "Less", more: "More", search: "Search", choose: "Choose", nothingFound: "Nothing found", showList: "Show the list", name: "Name", namePlaceholder: "NAME", valueOf: (name) => `Value of ${name}`, valuePlaceholder: "value", nameTaken: (name) => `${name} already exists`, digit: (index) => `Digit ${index}`,
	previousMonth: "Previous month", nextMonth: "Next month", unsaved: "Not saved", unsavedChanges: "Unsaved changes", reset: "Discard", save: "Save",
	navigation: "Primary navigation", openNavigation: "Navigation", expandMenu: "Expand menu", collapseMenu: "Collapse menu", account: (name) => `Account: ${name}`, path: "Path", skippedSteps: "Show the steps in between", siblings: (name) => `Others next to “${name}”`, menu: "Menu",
	selectAll: "Select all", select: (name) => `Select ${name}`, actions: "Actions", actionsFor: (name) => `Actions: ${name}`, selected: (count) => `${count} selected`, clearSelection: "Clear the selection", previousPage: "Previous page", nextPage: "Next page", pages: "Pages", range: (from, to, total) => `${from}–${to} of ${total}`, back: "Back", forward: "Forward", page: (number) => `Page ${number}`,
};
export const messages = { ru, en };
export type Language = keyof typeof messages;
/** For dates and numbers. English uses the day-first order the rest of Europe reads. */
export const LOCALES: Record<Language, string> = { ru: "ru-RU", en: "en-GB" };
