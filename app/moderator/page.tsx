import type {Metadata} from "next";
import ModeratorDashboard from "@/components/ModeratorDashboard";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Private moderator workspace · Today in GFW",robots:{index:false,follow:false},referrer:"no-referrer"};
export default function ModeratorPage(){return <main className="movement-page"><section className="movement-banner"><div className="wrap"><p className="movement-kicker">PRIVATE OPERATIONS</p><h1>Community moderation</h1><p>Authorized human review only. No automatic publication.</p></div></section><div className="wrap movement-content"><ModeratorDashboard/></div></main>}
