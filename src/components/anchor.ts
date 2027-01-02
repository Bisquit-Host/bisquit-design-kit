import { useRef, useState } from "react";

/**
 * Where a popup attaches: its button at full size. A pressed button shrinks, and a popup that measured it
 * as it looks would follow its edge in and back out.
 */
export function useStillAnchor() {
	const ref = useRef<HTMLButtonElement>(null);
	const [anchor] = useState(() => ({
		get contextElement() {
			return ref.current ?? undefined;
		},
		getBoundingClientRect() {
			if (!ref.current) return new DOMRect();
			const now = ref.current.getBoundingClientRect();
			const scale = Number.parseFloat(getComputedStyle(ref.current).scale) || 1;
			const width = now.width / scale;
			const height = now.height / scale;
			return new DOMRect(now.x - (width - now.width) / 2, now.y - (height - now.height) / 2, width, height);
		},
	}));
	return { anchor, trigger: { ref } };
}
