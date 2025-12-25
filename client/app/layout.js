import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "./components/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Daily Missions",
  description: "Construye consistencia diaria con micro-hábitos gamificados",
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={inter.variable}>
        <ToastProvider>
          <div className="app-wrapper">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
