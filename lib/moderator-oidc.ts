// Pure OIDC checks; no token or identity data is logged.
import {createPublicKey,verify,timingSafeEqual} from "node:crypto";
import type {JsonWebKey} from "node:crypto";
type Key=JsonWebKey & {kid?:string;alg?:string;use?:string};
export function equalSecret(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
function decode(part:string):Record<string,unknown>{
 if(!/^[A-Za-z0-9_-]+$/.test(part))throw Error("Invalid token");
 const obj:unknown=JSON.parse(Buffer.from(part,"base64url").toString("utf8"));
 if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Invalid token");
 return obj as Record<string,unknown>;
}
export function verifyGoogleIdentity(token:string,keys:Key[],clientId:string,nonce:string,email:string,now=Math.floor(Date.now()/1000)){
 if(token.length>16000)throw Error("Invalid token");
 const parts=token.split(".");if(parts.length!==3)throw Error("Invalid token");
 const [h,p,s]=parts,header=decode(h),claims=decode(p);
 if(header.alg!=="RS256"||typeof header.kid!=="string"||! /^[A-Za-z0-9_-]+$/.test(s))throw Error("Invalid signature");
 const key=keys.find(k=>k.kid===header.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256")&&(!k.use||k.use==="sig"));
 if(!key||!verify("RSA-SHA256",Buffer.from(h+"."+p),createPublicKey({key,format:"jwk"}),Buffer.from(s,"base64url")))throw Error("Invalid signature");
 if(!["https://accounts.google.com","accounts.google.com"].includes(String(claims.iss))||claims.aud!==clientId||(claims.azp!==undefined&&claims.azp!==clientId)||typeof claims.exp!=="number"||claims.exp<=now||typeof claims.iat!=="number"||claims.iat>now+60||claims.iat<now-600||claims.exp<=claims.iat||typeof claims.nonce!=="string"||!equalSecret(claims.nonce,nonce)||typeof claims.sub!=="string"||!claims.sub||claims.email_verified!==true||typeof claims.email!=="string"||claims.email.toLowerCase()!==email.toLowerCase())throw Error("Unauthorized identity");
 return {sub:claims.sub,email:claims.email.toLowerCase()};
}
