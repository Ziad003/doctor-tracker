import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Doctor Tracker",
  description: "Administrative doctor and patient management platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
