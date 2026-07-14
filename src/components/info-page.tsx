import { PageShell } from "@/components/store-shell";
export function InfoPage({title,children}:Readonly<{title:string;children:React.ReactNode}>){return <PageShell><main><header className="page-title"><div className="shell"><p className="eyebrow">Інформація</p><h1>{title}</h1></div></header><article className="shell info-copy">{children}</article></main></PageShell>}
