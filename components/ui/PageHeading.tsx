import type { ReactNode } from "react";

export default function PageHeading({ title, children, eyebrow }: {
  title: string;
  children: ReactNode;
  eyebrow?: ReactNode;
}) {
  return <header className="page-head">
    {eyebrow}
    <h1>{title}</h1>
    <p>{children}</p>
  </header>;
}
