import type { ReactNode } from "react";
import { Icon } from "./basics.tsx";
/** Label above, hint or error below. Every field in this file is built on it. */
export function Field({
	id,
	label,
	hint,
	error,
	extra,
	children,
	className = "",
}: Common & { id: string; extra?: ReactNode; children: ReactNode }) {
	return (
		<div className={`bq-field ${className}`}>
			{(label || extra) && (
				<div className="bq-field-top">
					{label && (
						<label className="bq-field-label" htmlFor={id}>
							{label}
						</label>
					)}
					{extra}
				</div>
			)}
			{children}
			{error ? (
				<span className="bq-field-error" id={`${id}-note`}>
					<Icon name="danger" />
					{error}
				</span>
			) : (
				hint && (
					<span className="bq-caption" id={`${id}-note`}>
						{hint}
					</span>
				)
			)}
		</div>
	);
}
export const noted = (id: string, error?: ReactNode, hint?: ReactNode) => ({
	id,
	"aria-invalid": !!error || undefined,
	"aria-describedby": error || hint ? `${id}-note` : undefined,
});

export type Common = { className?: string; label?: ReactNode; hint?: ReactNode; error?: ReactNode };
