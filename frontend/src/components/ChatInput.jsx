import { useState, useRef } from 'react'

const ACCEPTED = 'image/*,application/pdf,.txt,.md,.csv,.json,.py,.js,.jsx,.ts,.tsx,.html,.css,.xml,.yaml,.yml,.toml,.ini,.sh,.sql'

export default function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState('')
  const [attachedFile, setAttachedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const fileRef = useRef(null)

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setAttachedFile(file)
    setPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
    e.target.value = ''
  }

  function removeFile() {
    setAttachedFile(null)
    setPreviewUrl(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if ((!value.trim() && !attachedFile) || disabled) return
    onSend(value.trim(), attachedFile)
    setValue('')
    setAttachedFile(null)
    setPreviewUrl(null)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="bg-gray-900 border-t border-gray-800 px-5 py-4 shrink-0">
      {/* Attachment preview */}
      {attachedFile && (
        <div className="relative inline-flex items-center mb-3">
          {previewUrl ? (
            /* Image thumbnail */
            <img src={previewUrl} alt="preview" className="h-20 w-20 object-cover rounded-lg border border-gray-700" />
          ) : (
            /* File chip */
            <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-violet-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-xs text-gray-300 max-w-48 truncate">{attachedFile.name}</span>
            </div>
          )}
          <button
            type="button"
            onClick={removeFile}
            className="absolute -top-2 -right-2 bg-gray-700 hover:bg-gray-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs leading-none"
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={disabled}
          className="p-2.5 text-gray-400 hover:text-violet-400 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors shrink-0"
          title="Lampirkan file"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>

        <textarea
          rows={1}
          placeholder="Ketik pesan... (Enter kirim, Shift+Enter baris baru)"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="flex-1 resize-none max-h-36 overflow-y-auto bg-gray-950 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors leading-relaxed"
        />

        <button
          type="submit"
          disabled={disabled || (!value.trim() && !attachedFile)}
          className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-white font-medium text-sm transition-colors shrink-0"
        >
          {disabled ? '...' : 'Kirim'}
        </button>
      </form>
    </div>
  )
}
