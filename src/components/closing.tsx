import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

/**
 * Shows the last open content until the window has finished closing. Callers often drop the data in the same step
 * that closes the window, and without this the text would vanish first and leave an empty shell to fade out.
 */
function Held({ open, children }: { open: boolean | undefined; children: ReactNode }) {
	const [last, setLast] = useState(children);
	const closing = open === false;
	if (!closing && last !== children) setLast(children);
	return closing ? last : children;
}

/** What a window shows. Windows opened from inside it follow their own state. */
export function Contents(props: { open: boolean | undefined; children: ReactNode }) {
	return (
		<PresenceContext value={null}>
			<Held {...props} />
		</PresenceContext>
	);
}

type Presence = { open: boolean; onClosed: () => void };
const PresenceContext = createContext<Presence | null>(null);

/** Joins a window's own state with the WhileOpen around it, if there is one. */
export function useWindow(open: boolean | undefined) {
	const presence = useContext(PresenceContext);
	return {
		open: presence && !presence.open ? false : open,
		onOpenChangeComplete: (next: boolean) => {
			if (!next && presence && !presence.open) presence.onClosed();
		},
	};
}

function Turn({ open, onClosed, children }: Presence & { children: ReactNode }) {
	// Mounting closed and opening right after is what lets the window animate in.
	const [entered, setEntered] = useState(false);
	useEffect(() => setEntered(true), []);
	// Closed before it ever opened, so there is no animation to wait for.
	useEffect(() => {
		if (!open && !entered) onClosed();
	}, [open, entered, onClosed]);
	return <PresenceContext value={{ open: open && entered, onClosed }}>{children}</PresenceContext>;
}

/**
 * For a Dialog or Drawer that exists only while there is something to show. It stays mounted until the window has
 * animated out, and every opening starts with fresh state. Pass a value kept in state, not one built while rendering.
 *
 *     <WhileOpen value={editing}>{(item) => <EditDialog item={item} onClose={() => setEditing(null)} />}</WhileOpen>
 */
export function WhileOpen<T>({
	value,
	children,
}: {
	value: T | null | undefined | false;
	children: (value: T) => ReactNode;
}) {
	const open = value !== null && value !== undefined && value !== false;
	const [shown, setShown] = useState<{ item: { value: T } | null; open: boolean; turn: number }>({
		item: open ? { value } : null,
		open,
		turn: 0,
	});
	const [onClosed] = useState(() => () => setShown((now) => (now.open ? now : { ...now, item: null })));
	if (open && (!shown.open || !Object.is(shown.item?.value, value)))
		setShown({ item: { value }, open: true, turn: shown.open ? shown.turn : shown.turn + 1 });
	if (!open && shown.open) setShown({ ...shown, open: false });
	if (!shown.item) return null;
	return (
		<Turn key={shown.turn} open={shown.open} onClosed={onClosed}>
			<Held open={shown.open}>{children(shown.item.value)}</Held>
		</Turn>
	);
}
