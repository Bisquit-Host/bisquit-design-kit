import {
  cloneElement,
  createContext,
  use,
  useId,
  type ComponentProps,
  type ReactElement,
  type AriaAttributes,
} from "react";
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldValues,
  type FieldPath,
} from "react-hook-form";
import { classes } from "./styles.tsx";
import { Label } from "./fields.tsx";

export const Form = FormProvider;
const Name = createContext("");
const Id = createContext("");

export function FormField<T extends FieldValues, K extends FieldPath<T>, Result = T>(
  props: ControllerProps<T, K, Result>,
) {
  return (
    <Name value={props.name}>
      <Controller {...props} />
    </Name>
  );
}
export function FormItem({ className, ...props }: ComponentProps<"div">) {
  const id = useId();
  return (
    <Id value={id}>
      <div className={classes("space-y-2", className)} {...props} />
    </Id>
  );
}
function useField() {
  const id = use(Id),
    name = use(Name);
  const { getFieldState, formState } = useFormContext();
  const { error } = getFieldState(name, formState);
  return { id, error, description: id + "-note", message: id + "-error" };
}
export function FormLabel(props: ComponentProps<"label">) {
  return <Label htmlFor={use(Id)} {...props} />;
}
// Leave the child's ref and event handlers intact for register() and Controller.
export function FormControl({
  children,
}: {
  children: ReactElement<AriaAttributes & { id?: string }>;
}) {
  const { id, error, description, message } = useField();
  return cloneElement(children, {
    id,
    "aria-invalid": !!error,
    "aria-describedby": error ? description + " " + message : description,
    ...children.props,
  });
}
export function FormDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      id={useField().description}
      className={classes("text-sm text-text-muted", className)}
      {...props}
    />
  );
}
export function FormMessage({ className, children, ...props }: ComponentProps<"p">) {
  const { error, message } = useField();
  const body = error?.message ?? children;
  return body ? (
    <p
      id={message}
      role="alert"
      className={classes("text-sm font-medium text-danger", className)}
      {...props}
    >
      {body}
    </p>
  ) : null;
}
