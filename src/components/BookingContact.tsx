'use client'

import { useState, type ComponentPropsWithoutRef } from 'react'
import { bookingMessage } from '@/config/booking'
import { trackBookingContactClick } from '@/lib/gtag'

export function BookingContactLink({
  channel,
  ...props
}: Omit<ComponentPropsWithoutRef<'a'>, 'onClick' | 'onAuxClick'> & { channel: 'line' | 'email' }) {
  return (
    <a
      {...props}
      onClick={() => trackBookingContactClick(channel)}
      onAuxClick={(event) => {
        if (event.button === 1) trackBookingContactClick(channel)
      }}
    />
  )
}

export function BookingMessageTemplate() {
  const [copyStatus, setCopyStatus] = useState('')

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(bookingMessage)
      setCopyStatus('ひな形をコピーしました。LINEのトークに貼り付けてください。')
    } catch {
      setCopyStatus('コピーできない場合は、ひな形の文面を選択してコピーしてください。')
    }
  }

  return (
    <details className="mt-4 max-w-xl rounded-md border border-deep/15 bg-white/50 px-4">
      <summary className="cursor-pointer py-3 text-sm font-bold">申込み文面のひな形</summary>
      <p className="mb-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-700">{bookingMessage}</p>
      <button type="button" onClick={copyMessage} className="mb-3 rounded border border-deep/25 bg-white px-3 py-2 text-sm font-semibold">
        ひな形をコピー
      </button>
      <p role="status" className="mb-3 text-sm text-zinc-700">{copyStatus}</p>
    </details>
  )
}
