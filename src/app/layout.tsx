import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "./globals.css";
import { Shell } from "@/components/shell";
import { preferenceBootstrap } from "@/lib/i18n/preference";
import { message } from "@/lib/i18n/translate";
import { supportedLocale } from "@/lib/i18n/locale";
export async function generateMetadata(): Promise<Metadata> {
  const selected = await getLocale();
  const locale = supportedLocale(selected) ? selected : "ko";
  return {
    title: message("m0029", locale),
    description: message("m0030", locale),
  };
}
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferenceBootstrap }} />
      </head>
      <body>
        <NextIntlClientProvider
          locale={locale}
          messages={messages}
          timeZone="UTC"
        >
          <Shell>{children}</Shell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
