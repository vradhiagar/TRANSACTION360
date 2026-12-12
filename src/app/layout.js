
import "./globals.css";

export const metadata = {
  title: "Transaction360 | Financial Operations",
  description:
    "Enterprise transaction management, monitoring and analytics platform.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
