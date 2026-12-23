import { useController, type Control, type FieldValues, type ControllerRenderProps, type FieldPath } from "react-hook-form";

/** Spread the result onto a field. React Hook Form retains ownership of its ref and validation. */
export function useField<T extends FieldValues, K extends FieldPath<T>, Result>(
	control: Control<T, unknown, Result>,
	name: K,
): ControllerRenderProps<T, K> & { error?: string } {
	const { field, fieldState } = useController({ control, name });
	return { ...field, error: fieldState.error?.message };
}
