import { Toast } from "@base-ui/react/toast";
import { Tooltip } from "@base-ui/react/tooltip";
import { type ComponentProps, type ComponentType, createContext, type ReactNode, use, useMemo } from "react";
import { logo } from "../../generated/logo.ts";
import { Toasts, toastManager } from "./feedback.tsx";
import { type Language, LOCALES, type Messages, messages } from "./messages.ts";

export type LinkComponent = ComponentType<ComponentProps<"a">>;
export type Brand = { name: string; logo: string };
const bisquit = { name: "Bisquit.Host", logo };
type Kit = { brand: Brand; t: Messages; locale: string; Link: LinkComponent | "a"; go: (href: string) => void };
const leave = (href: string) => location.assign(href);
// A standalone control needs strings and links, without importing the default logo.
const KitContext = createContext<Kit | Omit<Kit, "brand">>({ t: messages.ru, locale: LOCALES.ru, Link: "a", go: leave });
export const useControls = () => use(KitContext);
/** The words, locale and links the kit's own components use. Yours may use them too. */
export function useKit(): Kit {
	const kit = useControls();
	return useMemo(() => "brand" in kit ? kit : { ...kit, brand: bisquit }, [kit]);
}
/** Localize a single control in an app that doesn't use the global toast and tooltip providers. */
export function KitLocale({ language, children }: { language: Language; children: ReactNode }) {
	const parent = useControls();
	const value = useMemo(() => ({ ...parent, t: messages[language], locale: LOCALES[language] }), [parent, language]);
	return <KitContext value={value}>{children}</KitContext>;
}

/** Goes around the whole app, once. */
export function KitProvider({ brand = bisquit, tooltipDelay = 350, toastTimeout = 4000, language = "ru", link = "a", navigate = leave, children }: {
	brand?: Partial<Brand>;
	tooltipDelay?: number;
	toastTimeout?: number;
	language?: Language;
	/** Your router's link, taking `href`. Without it links reload the page. */
	link?: LinkComponent | "a";
	/** Your router's navigation, for menu items that lead somewhere. */
	navigate?: (href: string) => void;
	children: ReactNode;
}) {
	const kit = useMemo(() => ({ brand: {name: brand.name ?? bisquit.name, logo: brand.logo ?? bisquit.logo}, t: messages[language], locale: LOCALES[language], Link: link, go: navigate }), [brand, language, link, navigate]);
	return <KitContext value={kit}><Tooltip.Provider delay={tooltipDelay}><Toast.Provider toastManager={toastManager} timeout={toastTimeout}>{children}<Toasts /></Toast.Provider></Tooltip.Provider></KitContext>;
}
