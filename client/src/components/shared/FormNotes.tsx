type FieldNoteProps = { id: string; error?: string; hint?: string };

// What is wrong with the field with this id, or how to fill it in.
export const FieldNote = ({ id, error, hint }: FieldNoteProps) =>
  error || hint ? (
    <p
      id={`${id}-note`}
      className={`mt-2 text-sm font-medium ${error ? "text-red-600" : "text-gray-500"}`}
    >
      {error || hint}
    </p>
  ) : null;

export const FormError = ({ text }: { text?: string }) =>
  text ? (
    <p
      role="alert"
      className="px-4 py-3 rounded-xl bg-red-50 text-sm font-medium text-red-700"
    >
      {text}
    </p>
  ) : null;
