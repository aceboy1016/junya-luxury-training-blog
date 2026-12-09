'use client'

import Script from 'next/script'

interface GoogleAnalyticsProps {
  ga_id: string
  bookingOnly?: boolean
}

const GoogleAnalytics = ({ ga_id, bookingOnly = false }: GoogleAnalyticsProps) => {
  // プレースホルダーIDの場合は何も表示しない
  if (!/^G-[A-Z0-9]+$/.test(ga_id) || ga_id === 'G-XXXXXXXXXX') {
    if (process.env.NODE_ENV === 'development') {
      console.log('🔍 Google Analytics: プレースホルダーIDが設定されています。実際の測定IDを設定してください。')
    }
    return null
  }

  return (
    <>
      {/* Google Analytics */}
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${ga_id}`}
      />
      <Script
        id={bookingOnly ? 'google-analytics-booking' : 'google-analytics'}
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
            gtag('js', new Date());
            gtag('config', '${ga_id}', {
              page_title: document.title,
              page_location: ${bookingOnly ? 'window.location.origin + window.location.pathname' : 'window.location.href'},
              ${bookingOnly ? 'send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,' : ''}
            });
          `,
        }}
      />
    </>
  )
}

export default GoogleAnalytics
