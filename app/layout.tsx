import type { Metadata } from "next";
import "./globals.css";
import "./flowline.css";
export const metadata: Metadata = {
 title: "Flowline Markets — Charting Workspace",
 description: "A responsive multi-market charting workspace by Flowline Studio.",
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>{children}</body></html>;
}