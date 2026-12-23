/** What things are called in Bisquit, and which Lucide icon means it. One idea, one icon, in every product. */
export const icons = {
	// Places
	home: "house", servers: "server", cloud: "cloud", game: "gamepad-2", bot: "bot", finances: "wallet",
	subscriptions: "repeat", support: "life-buoy", settings: "settings", account: "user", assistant: "sparkles",
	// Inside a server
	console: "square-terminal", files: "folder", databases: "database", schedules: "clock", subusers: "users", backups: "archive",
	network: "network", startup: "circle-play", activity: "history", plugins: "puzzle", mods: "box", modpacks: "package",
	cpu: "cpu", ram: "memory-stick", disk: "hard-drive",
	// Actions
	start: "play", stop: "square", restart: "rotate-cw", power: "power", add: "plus", remove: "minus", delete: "trash-2", edit: "pencil",
	copy: "copy", search: "search", filter: "list-filter", download: "download", upload: "upload", send: "send-horizontal",
	open: "external-link", signOut: "log-out", more: "ellipsis", close: "x", show: "eye", hide: "eye-off", pay: "zap",
	// Signs
	check: "check", success: "circle-check", attention: "triangle-alert", danger: "circle-alert", info: "info", lock: "lock", key: "key-round",
	passkey: "fingerprint-pattern", protection: "shield-check", card: "credit-card", gift: "gift", tag: "tag", globe: "globe", star: "star",
	inbox: "inbox", bell: "bell", calendar: "calendar", chat: "message-circle", link: "link", file: "file", moneyIn: "arrow-down-left", moneyOut: "arrow-up-right",
	next: "chevron-right", expand: "chevron-down", choose: "chevrons-up-down", dark: "moon", light: "sun", menu: "menu", collapse: "panel-left", attach: "paperclip", retry: "refresh-cw", table: "table-2", chart: "chart-line", wrench: "wrench", down: "arrow-down", forms: "sliders-horizontal", sortUp: "arrow-up", sortDown: "arrow-down", previous: "chevron-left", folder: "folder", code: "file-code", archiveFile: "file-archive", image: "image", language: "languages", type: "type", color: "palette", shape: "shapes",
} as const;
export type IconName = keyof typeof icons;
/** Media controls are solid everywhere in the world, so they are here too. Everything else stays a line. */
export const solid: ReadonlySet<string> = new Set(["start", "stop"]);
