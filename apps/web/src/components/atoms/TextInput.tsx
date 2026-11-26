import type { InputHTMLAttributes } from "react";
import { Input } from "./Input";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <Input {...props} />;
}
