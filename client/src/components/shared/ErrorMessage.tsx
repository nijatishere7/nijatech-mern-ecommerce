type ErrorMessageProps = { text: string; onRetry: () => void };

export const ErrorMessage = ({ text, onRetry }: ErrorMessageProps) => (
  <div role="alert" className="py-20 px-4 text-center">
    <p className="mb-4 text-gray-600">{text}</p>
    <button
      onClick={onRetry}
      className="btn-primary"
    >
      Yenidən cəhd et
    </button>
  </div>
);
