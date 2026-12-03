import assert from "node:assert/strict";
import {generateKeyPairSync,sign} from "node:crypto";
import {verifyGoogleIdentity,equalSecret} from "../lib/moderator-oidc.ts";
const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});
const key={...publicKey.export({format:"jwk"}),kid:"test",alg:"RS256",use:"sig"};
const now=1800000000,client="fixture.apps.googleusercontent.com",nonce="nonce-fixture",email="moderator@example.com";
const base={iss:"https://accounts.google.com",aud:client,iat:now-10,exp:now+3600,nonce,sub:"fixture-sub",email,email_verified:true};
function token(claims=base,header={alg:"RS256",kid:"test"}){const part=x=>Buffer.from(JSON.stringify(x)).toString("base64url");const payload=part(header)+"."+part(claims);return payload+"."+sign("RSA-SHA256",Buffer.from(payload),privateKey).toString("base64url");}
const check=t=>verifyGoogleIdentity(t,[key],client,nonce,email,now);
assert.equal(check(token()).email,email);
for(const change of [{email:"other@example.com"},{email_verified:false},{email_verified:"true"},{nonce:"wrong"},{aud:"wrong"},{azp:"wrong"},{iss:"https://example.com"},{exp:now},{iat:now+61},{iat:now-601},{sub:""}])assert.throws(()=>check(token({...base,...change})));
assert.throws(()=>check(token(base,{alg:"none",kid:"test"})));
assert.throws(()=>check(token(base,{alg:"RS256",kid:"wrong"})));
assert.throws(()=>check(token().replace(/\.[^.]+$/,".AAAA")));
assert.equal(equalSecret("same","same"),true);assert.equal(equalSecret("different","same"),false);
console.log("Moderator OIDC signature, issuer, audience, expiry, nonce, and verified-email allowlist tests passed");
