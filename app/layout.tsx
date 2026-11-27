import type {Metadata} from "next";
import type {ReactNode} from "react";
import "./style.css";

export const metadata: Metadata = {
  title: "FutureMe · Decision simulator",
  description: "Model the financial side of a career change, a move, or a home purchase.",
  robots: {index: false, follow: false},
};

export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
