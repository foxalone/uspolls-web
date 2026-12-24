import type { NextApiRequest, NextApiResponse } from "next";
import { authorizeVoteHubSync } from "../../../src/lib/admin/protectSync";
import { publishMatchups } from "../../../src/lib/news/matchups";
export const config={maxDuration:180};
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(req.method!=="GET" && req.method!=="POST") return res.status(405).end();
  const auth=authorizeVoteHubSync(req);
  if(!auth.ok) return res.status(auth.status).json({error:auth.error});
  res.setHeader("Cache-Control","no-store");
  return res.json(await publishMatchups());
}
