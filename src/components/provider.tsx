import { Toast } from "@base-ui/react/toast";
import { Tooltip } from "@base-ui/react/tooltip";
import { type ComponentProps, type ComponentType, createContext, type ReactNode, use, useMemo } from "react";
import { Toasts } from "./feedback.tsx";
import { type Language, LOCALES, type Messages, messages } from "./messages.ts";

export type LinkComponent = ComponentType<ComponentProps<"a">>;
type Kit = { t: Messages; locale: string; Link: LinkComponent | "a"; go: (href: string) => void };
const leave = (href: string) => location.assign(href);
const KitContext = createContext<Kit>({ t: messages.ru, locale: LOCALES.ru, Link: "a", go: leave });
/** The words, locale and links the kit's own components use. Yours may use them too. */
export const useKit = () => use(KitContext);

/** Goes around the whole app, once. */
export function KitProvider({ language = "ru", link = "a", navigate = leave, children }: {
	language?: Language;
	/** Your router's link, taking `href`. Without it links reload the page. */
	link?: LinkComponent | "a";
	/** Your router's navigation, for menu items that lead somewhere. */
	navigate?: (href: string) => void;
	children: ReactNode;
}) {
	const kit = useMemo(() => ({ t: messages[language], locale: LOCALES[language], Link: link, go: navigate }), [language, link, navigate]);
	return <KitContext value={kit}><Tooltip.Provider delay={350}><Toast.Provider timeout={4000}>{children}<Toasts /></Toast.Provider></Tooltip.Provider></KitContext>;
}
