// OIDC: apenas o workflow de recuperação deste repositório, na main.
const ISS="https://token.actions.githubusercontent.com";
const AUD="https://certidaodeobjetoepe.org/recuperacao-neon";
const WORKFLOW="rhaullopes1/certidaodeobjetoepe/.github/workflows/recuperacao-neon.yml@refs/heads/main";
function bytes(s:string){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));}
function json(s:string){return JSON.parse(new TextDecoder().decode(bytes(s))) as Record<string,unknown>;}
export function claimsCronValidos(p:Record<string,unknown>,now=Math.floor(Date.now()/1000)){
 return p.iss===ISS&&p.aud===AUD&&p.repository==="rhaullopes1/certidaodeobjetoepe"&&p.repository_id==="1358306237"&&p.ref==="refs/heads/main"&&p.workflow_ref===WORKFLOW&&["schedule","workflow_dispatch","push"].includes(String(p.event_name))&&typeof p.exp==="number"&&p.exp>now&&typeof p.nbf==="number"&&p.nbf<=now+30&&typeof p.iat==="number"&&p.iat<=now+30&&now-p.iat<600;
}
export async function verificarCronGitHub(token:string):Promise<boolean>{
 try{
  if(token.length>10000)return false;
  const parts=token.split(".");if(parts.length!==3)return false;
  const [a,b,c]=parts;const h=json(a),p=json(b);
  if(h.alg!=="RS256"||typeof h.kid!=="string"||!claimsCronValidos(p))return false;
  const res=await fetch(ISS+"/.well-known/jwks",{signal:AbortSignal.timeout(5000)});
  if(!res.ok)return false;
  const data=await res.json() as {keys?:Array<JsonWebKey&{kid?:string}>};
  const key=data.keys?.find(k=>k.kid===h.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256"));
  if(!key)return false;
  const pub=await crypto.subtle.importKey("jwk",key,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5",pub,bytes(c),new TextEncoder().encode(a+"."+b));
 }catch{return false;}
}
