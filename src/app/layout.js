import "./globals.css";
import AuthProviderWrapper from "@/components/layout/AuthProvider";

export const metadata = {
  title: "Garage POS — Spare Parts Inventory & Sales",
  description:
    "Lightweight Point of Sale and Spare Parts Inventory Management System for vehicle garages. Manage inventory, track sales, and generate reports.",
  keywords: "POS, garage, spare parts, inventory, sales, vehicle",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProviderWrapper>{children}</AuthProviderWrapper>
      </body>
    </html>
  );
}
