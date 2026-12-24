import { useState } from "react";
import type { GetServerSideProps } from "next";
import { Seo } from "../src/components/Seo";
import { AdminLogin } from "../src/components/AdminLogin";
import { AdminRawPolls } from "../src/components/AdminRawPolls";
import type { PublicPollRow } from "../src/lib/polls/summarize";
import type { VoteHubSyncDoc } from "../src/lib/votehub/types";

type AdminPageProps =
  | { authed: false }
  | {
      authed: true;
      email: string;
      polls: PublicPollRow[];
      raw: Record<string, unknown>[];
      sync: VoteHubSyncDoc | null;
    };

function PreviewDevices() {
  const [id,setId]=useState("");
  const [message,setMessage]=useState("");
  async function update(grant:boolean) {
    const result=await fetch("/api/admin/mobile-preview",{method:"POST",headers:{"Content-Type":"application/json","X-Preview-Action":"device"},body:JSON.stringify({id,grant})}).catch(()=>null);
    setMessage(result?.ok ? grant ? "Enabled for 30 days. Reopen the profile." : "Revoked." : "Check the device code and administrator session.");
  }
  return <section className="campaign-panel">
    <h2>Mobile language preview</h2>
    <p>Press and hold VotePulse in your app profile. Enter only the code shown on your own device.</p>
    <input aria-label="Device code" placeholder="Device code" value={id} onChange={e=>setId(e.target.value)} />
    <button onClick={()=>update(true)}>Enable</button> <button onClick={()=>update(false)}>Revoke</button>
    <p role="status">{message}</p>
  </section>;
}

export default function AdminPage(props: AdminPageProps) {
  return (
    <>
      <Seo title="Admin raw polls" description="Private poll archive for the site administrator." path="/admin" noindex />
      {props.authed ? (
        <><PreviewDevices/><AdminRawPolls email={props.email} polls={props.polls} raw={props.raw} sync={props.sync} /></>
      ) : (
        <AdminLogin />
      )}
    </>
  );
}

export const getServerSideProps: GetServerSideProps<AdminPageProps> = async ({ req }) => {
  const { verifyAdminSession } = await import("../src/lib/admin/session");
  const session = await verifyAdminSession(req);
  if (!session) {
    return { props: { authed: false } };
  }

  try {
    const { getAdminRawSnapshot } = await import("../src/lib/polls/adminData");
    const snapshot = await getAdminRawSnapshot();
    return { props: { authed: true, email: session.email, ...snapshot } };
  } catch {
    return {
      props: {
        authed: true,
        email: session.email,
        polls: [],
        raw: [],
        sync: null,
      },
    };
  }
};
