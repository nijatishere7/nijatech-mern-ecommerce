// Hooks
import { useState, type FormEvent } from "react";

// Keeps what is wrong with a form: a text for each input id, and under "form"
// why the server refused it.
export const useFormErrors = () => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Takes the text for each wrong field and false for the others. Returns
  // whether all are correct; if not, the first wrong one gets the focus.
  const check = (fields: Record<string, string | false>) => {
    const wrong = Object.entries(fields).filter(
      (field): field is [string, string] => Boolean(field[1]),
    );
    setErrors(Object.fromEntries(wrong));
    if (wrong.length > 0) document.getElementById(wrong[0][0])?.focus();
    return wrong.length === 0;
  };

  return {
    errors,
    check,
    setFormError: (form: string) => setErrors({ form }),
    clearErrors: () => setErrors({}),
    formProps: {
      noValidate: true, // the texts come from here, not from the browser
      onChange: (e: FormEvent) => {
        const { id } = e.target as HTMLElement;
        setErrors((old) => ({ ...old, [id]: "", form: "" }));
      },
    },
    getFieldProps: (id: string) => ({
      id,
      required: true,
      "aria-invalid": Boolean(errors[id]),
      "aria-describedby": `${id}-note`,
    }),
  };
};
