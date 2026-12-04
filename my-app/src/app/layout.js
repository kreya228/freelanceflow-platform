import "./globals.css";
import { Suspense } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

export const metadata = {
  title: "FreelanceFlow | Freelancer workspace",
  description:
    "A clear workspace for managing freelance clients, projects, and deadlines.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <Suspense fallback={<aside aria-hidden="true" className="sidebar" />}>
            <Sidebar />
          </Suspense>
          <div className="main-column">
            <Header />
            <main className="content-wrap">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
