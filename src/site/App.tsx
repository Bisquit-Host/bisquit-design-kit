import { Toast } from "@base-ui/react/toast";
import { Tooltip } from "@base-ui/react/tooltip";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { IconButton } from "../components/basics";
import { Nav, type NavEntry } from "../components/navigation";
import { Toasts } from "../components/feedback";
import { Color, Controls, Icons, Motion, Overlays, Products, Shape, StatusPage, Type } from "./pages";
import { NavigationPage, TablesPage } from "./more-pages";
import { FinancesScreen } from "./screens/Finances";
import { ChartsPage, ChatPage, FormsPage } from "./new-pages";
import { AssistantScreen } from "./screens/Assistant";
import { FilesScreen } from "./screens/Files";
import { ServerScreen } from "./screens/Server";
import { ServicesScreen } from "./screens/Services";
import { SettingsScreen } from "./screens/Settings";
import { TicketScreen } from "./screens/Ticket";
import { VdsScreen } from "./screens/Vds";

const NAV: NavEntry[] = [
	{ title: "Screens" }, { id: "server", label: "Panel: server", icon: "servers", href: "#server" }, { id: "files", label: "Panel: files", icon: "files", href: "#files" }, { id: "settings", label: "Panel: settings", icon: "settings", href: "#settings" }, { id: "assistant", label: "Panel: assistant", icon: "assistant", href: "#assistant" }, { id: "services", label: "Clientarea: servers", icon: "game", href: "#services" }, { id: "vds", label: "Clientarea: VDS", icon: "cloud", href: "#vds" }, { id: "ticket", label: "Clientarea: ticket", icon: "support", href: "#ticket" }, { id: "finances", label: "Clientarea: finances", icon: "finances", href: "#finances" },
	{ title: "Components" }, { id: "controls", label: "Buttons and forms", icon: "power", href: "#controls" }, { id: "forms", label: "Long forms", icon: "forms", href: "#forms" }, { id: "status", label: "Status and data", icon: "activity", href: "#status" }, { id: "tables", label: "Tables", icon: "table", href: "#tables" }, { id: "charts", label: "Charts", icon: "chart", href: "#charts" }, { id: "chat", label: "Chat", icon: "chat", href: "#chat" }, { id: "navigation", label: "Navigation", icon: "menu", href: "#navigation" }, { id: "overlays", label: "Dialogs, menus, toasts", icon: "bell", href: "#overlays" },
	{ title: "Foundations" }, { id: "color", label: "Color", icon: "color", href: "#color" }, { id: "type", label: "Type", icon: "type", href: "#type" }, { id: "icons", label: "Icons", icon: "star", href: "#icons" }, { id: "motion", label: "Motion", icon: "pay", href: "#motion" }, { id: "shape", label: "Shape", icon: "shape", href: "#shape" }, { id: "products", label: "In each product", icon: "modpacks", href: "#products" },
];
const PAGES: Record<string, () => React.JSX.Element> = { server: ServerScreen, files: FilesScreen, services: ServicesScreen, settings: SettingsScreen, vds: VdsScreen, ticket: TicketScreen, assistant: AssistantScreen, forms: FormsPage, charts: ChartsPage, chat: ChatPage, finances: FinancesScreen, tables: TablesPage, navigation: NavigationPage, controls: Controls, status: StatusPage, overlays: Overlays, color: Color, type: Type, icons: Icons, motion: Motion, shape: Shape, products: Products };
const SCREENS = ["server", "files", "settings", "assistant", "services", "vds", "ticket", "finances"];

const read = () => (location.hash.slice(1) in PAGES ? location.hash.slice(1) : "server");
function App() {
	const [page, setPage] = useState(read);
	const [dark, setDark] = useState(() => localStorage.getItem("mode") !== "light");
	useEffect(() => {
		const go = () => { setPage(read()); scrollTo(0, 0); };
		addEventListener("hashchange", go);
		return () => removeEventListener("hashchange", go);
	}, []);
	useEffect(() => {
		document.documentElement.classList.toggle("dark", dark);
		localStorage.setItem("mode", dark ? "dark" : "light");
	}, [dark]);
	const Page = PAGES[page];
	return (
		<Tooltip.Provider delay={350}>
			<Toast.Provider timeout={4000}>
				<div className="site">
					<aside className="site-side">
						<div className="site-brand"><a className="bq-heading" href="#server">Design kit</a><IconButton size="small" icon={dark ? "light" : "dark"} label={dark ? "Light mode" : "Dark mode"} onClick={() => setDark(!dark)} /></div>
						<Nav label="Design kit" items={NAV} current={page} />
					</aside>
					<main className={SCREENS.includes(page) ? "site-screen" : "site-page"} key={page}><Page /></main>
				</div>
				<Toasts />
			</Toast.Provider>
		</Tooltip.Provider>
	);
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
