type ErrorMessageProps = { text: string; onRetry: () => void };

export const ErrorMessage = ({ text, onRetry }: ErrorMessageProps) => (
  <div role="alert" className="py-20 px-4 text-center">
    <p className="mb-4 text-gray-600">{text}</p>
    <button
      onClick={onRetry}
      className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors"
    >
      Yenidən cəhd et
    </button>
  </div>
);
