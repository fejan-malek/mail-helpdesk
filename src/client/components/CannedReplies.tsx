import { useState } from 'react';

interface CannedReply {
  id: string;
  label: string;
  text: string;
}

const CANNED_REPLIES: CannedReply[] = [
  {
    id: 'welcome',
    label: 'Welcome',
    text: "Hello! Thank you for reaching out to the mod team. How can we help you today?",
  },
  {
    id: 'resolved',
    label: 'Resolved',
    text: "We've addressed your concern and are marking this ticket as resolved. Feel free to reach out if you need anything else!",
  },
  {
    id: 'rule_violation',
    label: 'Rule Violation',
    text: "Your post was removed because it violates our community rules. Please review the sidebar for more information.",
  },
  {
    id: 'investigating',
    label: 'Investigating',
    text: "We are currently looking into this matter and will get back to you as soon as possible. Thank you for your patience.",
  },
];

interface CannedRepliesProps {
  onSelect: (text: string) => void;
}

export const CannedReplies = ({ onSelect }: CannedRepliesProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <div>
        <button
          type="button"
          className="inline-flex justify-center w-full rounded border border-gray-300 dark:border-gray-600 shadow-sm px-2 py-1 bg-white dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
          onClick={() => setIsOpen(!isOpen)}
        >
          Canned Replies
          <svg
            className="-mr-1 ml-1 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="origin-bottom-left absolute left-0 bottom-full mb-2 w-56 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-20">
            <div className="py-1" role="menu" aria-orientation="vertical">
              {CANNED_REPLIES.map((reply) => (
                <button
                  key={reply.id}
                  className="block w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  role="menuitem"
                  onClick={() => {
                    onSelect(reply.text);
                    setIsOpen(false);
                  }}
                >
                  <span className="font-semibold block">{reply.label}</span>
                  <span className="text-gray-500 dark:text-gray-400 truncate block">
                    {reply.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
