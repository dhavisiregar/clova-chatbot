export default function ChatMessage({ role, content, imageUrl, fileName, isStreaming }) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse self-end' : 'self-start'} max-w-[85%]`}>
      {/* Avatar */}
      <div className="text-xl shrink-0 mt-0.5">{isUser ? '🧑' : '🤖'}</div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <span className="text-xs text-gray-500 font-medium px-1">
          {isUser ? 'Kamu' : 'Clova'}
        </span>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap wrap-break-word ${
            isUser
              ? 'bg-violet-700 text-violet-50 rounded-br-sm'
              : 'bg-gray-800 border border-gray-700 text-gray-100 rounded-bl-sm'
          }`}
        >
          {imageUrl && (
            <img
              src={imageUrl}
              alt="uploaded"
              className="max-w-xs max-h-60 rounded-lg mb-2 object-contain"
            />
          )}
          {fileName && (
            <div className="flex items-center gap-2 mb-2 bg-black/20 rounded-lg px-3 py-2 w-fit">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 shrink-0 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-xs truncate max-w-50">{fileName}</span>
            </div>
          )}
          {content && <p>{content}</p>}
          {isStreaming && (
            <span className="inline-block ml-0.5 text-violet-400 animate-blink">▋</span>
          )}
        </div>
      </div>
    </div>
  )
}
