import { useEffect, useState } from 'react'
import inboxService from '../service/inbox'
import { EnvelopeIcon, EnvelopeOpenIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline'

const TYPE_LABELS = {
    question: 'Pytanie',
    reply: 'Odpowiedź',
    system: 'Systemowe',
}

const TYPE_COLORS = {
    question: 'bg-blue-100 text-blue-700',
    reply: 'bg-green-100 text-green-700',
    system: 'bg-gray-100 text-gray-600',
}

const MessageDetail = ({ message, onBack, onReply }) => {
    const [replyText, setReplyText] = useState('')
    const [isSending, setIsSending] = useState(false)
    const canReply = message.type === 'question' && message.sender

    const handleReply = async (e) => {
        e.preventDefault()
        if (!replyText.trim()) return
        try {
            setIsSending(true)
            await onReply(message.uniqueid, replyText.trim())
            setReplyText('')
        } finally {
            setIsSending(false)
        }
    }

    return (
        <div className="flex flex-col gap-y-4">
            <button
                type="button"
                onClick={onBack}
                className="self-start text-sm text-open-know-secondary hover:underline"
            >
                ← Wróć do skrzynki
            </button>

            <div className="rounded-md border border-gray-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div className="flex flex-col gap-y-1">
                        <span className="text-lg font-semibold text-gray-800">{message.subject}</span>
                        <div className="flex items-center gap-x-3 text-xs text-gray-400">
                            <span className={`rounded px-2 py-0.5 font-medium ${TYPE_COLORS[message.type]}`}>
                                {TYPE_LABELS[message.type]}
                            </span>
                            {message.sender && <span>Od: <strong className="text-gray-600">{message.sender.name}</strong></span>}
                            {message.relatedCourse && (
                                <span>Kurs: <strong className="text-gray-600">{message.relatedCourse.name}</strong></span>
                            )}
                            <span>{new Date(message.createdAt).toLocaleString('pl-PL')}</span>
                        </div>
                    </div>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{message.body}</p>
            </div>

            {canReply && (
                <form onSubmit={handleReply} className="flex flex-col gap-y-2">
                    <div className="text-sm font-medium text-gray-700">Odpowiedz:</div>
                    <textarea
                        className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:border-open-know-secondary"
                        rows={4}
                        placeholder="Napisz odpowiedź..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                    />
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSending || !replyText.trim()}
                            className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                            {isSending ? 'Wysyłanie...' : 'Wyślij odpowiedź'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

const Inbox = () => {
    const [messages, setMessages] = useState([])
    const [selected, setSelected] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        async function load() {
            try {
                const data = await inboxService.getInbox()
                setMessages(data)
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [])

    const handleSelect = async (msg) => {
        setSelected(msg)
        if (!msg.isRead) {
            await inboxService.markAsRead(msg.uniqueid)
            setMessages(prev => prev.map(m => m.uniqueid === msg.uniqueid ? { ...m, isRead: true } : m))
        }
    }

    const handleMarkAllRead = async () => {
        await inboxService.markAllAsRead()
        setMessages(prev => prev.map(m => ({ ...m, isRead: true })))
    }

    const handleReply = async (parentId, body) => {
        await inboxService.sendReply(parentId, body)
    }

    const unreadCount = messages.filter(m => !m.isRead).length

    if (isLoading) return <div className="text-sm text-gray-400 mt-6">Ładowanie...</div>

    if (selected) {
        return (
            <div className="text-gray-700">
                <h1 className="text-xl font-medium mb-4">Skrzynka odbiorcza</h1>
                <MessageDetail
                    message={selected}
                    onBack={() => setSelected(null)}
                    onReply={handleReply}
                />
            </div>
        )
    }

    return (
        <div className="text-gray-700">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-medium">
                    Skrzynka odbiorcza
                    {unreadCount > 0 && (
                        <span className="ml-2 rounded-full bg-open-know-primary px-2 py-0.5 text-xs font-semibold text-white">
                            {unreadCount}
                        </span>
                    )}
                </h1>
                {unreadCount > 0 && (
                    <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-sm text-open-know-secondary hover:underline"
                    >
                        Oznacz wszystkie jako przeczytane
                    </button>
                )}
            </div>

            {messages.length === 0 ? (
                <div className="rounded-md bg-open-know-tertiary px-4 py-3 text-sm text-gray-500">
                    Skrzynka jest pusta.
                </div>
            ) : (
                <div className="flex flex-col gap-y-2">
                    {messages.map(msg => (
                        <button
                            key={msg.uniqueid}
                            type="button"
                            onClick={() => handleSelect(msg)}
                            className={`w-full text-left rounded-md border px-4 py-3 transition-colors hover:border-open-know-secondary ${
                                msg.isRead ? 'border-gray-200 bg-white' : 'border-open-know-secondary bg-blue-50'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-x-2 min-w-0">
                                    {msg.isRead
                                        ? <EnvelopeOpenIcon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                                        : <EnvelopeIcon className="mt-0.5 h-4 w-4 shrink-0 text-open-know-secondary" />
                                    }
                                    <div className="min-w-0">
                                        <div className={`text-sm truncate ${msg.isRead ? 'font-normal text-gray-700' : 'font-semibold text-gray-900'}`}>
                                            {msg.subject}
                                        </div>
                                        <div className="flex items-center gap-x-2 mt-0.5 text-xs text-gray-400">
                                            <span className={`rounded px-1.5 py-0.5 font-medium ${TYPE_COLORS[msg.type]}`}>
                                                {TYPE_LABELS[msg.type]}
                                            </span>
                                            {msg.sender && <span>{msg.sender.name}</span>}
                                            {msg.relatedCourse && <span>· {msg.relatedCourse.name}</span>}
                                        </div>
                                    </div>
                                </div>
                                <span className="shrink-0 text-xs text-gray-400">
                                    {new Date(msg.createdAt).toLocaleDateString('pl-PL')}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Inbox
