export default{async fetch(req,env){const u=new URL(req.url);const h={'cache-control':'no-store'};
if(u.pathname==='/api/ping')return new Response('ok',{headers:h});
if(u.pathname==='/api/down'){let n=Math.min(+u.searchParams.get('bytes')||25000000,50000000);const c=new Uint8Array(65536);crypto.getRandomValues(c);const s=new ReadableStream({pull(ctrl){if(n<=0)return ctrl.close();const k=Math.min(n,c.length);ctrl.enqueue(k===c.length?c:c.subarray(0,k));n-=k}});return new Response(s,{headers:{...h,'content-type':'application/octet-stream'}})}
if(u.pathname==='/api/up'){await req.arrayBuffer();return new Response('ok',{headers:h})}
return env.ASSETS.fetch(req)}}
