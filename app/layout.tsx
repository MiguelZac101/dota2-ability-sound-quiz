import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dota2-ability-sound-quiz.vercel.app"),
  title: "Dota 2: Guess the Ability by Sound",
  description:
    "Test your Dota 2 knowledge! Listen to short hero ability sound effects across 10 rounds and 3 difficulty levels (1.0s, 0.7s, 0.3s) and pick the right skill.",
  keywords: [
    "Dota 2",
    "Dota 2 quiz",
    "Dota 2 ability sound",
    "guess the ability",
    "Dota 2 trivia",
    "Valve",
  ],
  authors: [{ name: "Miguel Zack", url: "https://miguelzack.vercel.app" }],
  creator: "Miguel Zack",
  openGraph: {
    title: "Dota 2: Guess the Ability by Sound",
    description:
      "Can you recognize Dota 2 hero abilities from a 0.3s sound clip? Play the 10-round audio quiz!",
    url: "https://dota2-ability-sound-quiz.vercel.app",
    siteName: "Dota 2 Ability Sound Quiz",
    type: "website",
    images: [
      {
        url: "/screenshots/juego.png", // O cámbialo a "/screenshots/juego.png" si prefieres mostrar la onda
        width: 1200,
        height: 630,
        alt: "Dota 2 Ability Sound Quiz preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dota 2: Guess the Ability by Sound",
    description:
      "Can you recognize Dota 2 hero abilities from a 0.3s sound clip? Play the 10-round audio quiz!",
    images: ["/screenshots/juego.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
