export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const h = { 'cache-control': 'no-store' };
    if (u.pathname === '/api/ip') {
      const cf = req.cf || {};
      const cur = req.headers.get('cf-connecting-ip') || '';
      let ip = u.searchParams.get('ip') || cur;
      if (!/^[0-9a-fA-F:.]{2,45}$/.test(ip)) ip = cur;
      const same = ip === cur;
      const d = {
        ip,
        version: ip.includes(':') ? 6 : 4,
        country: same ? (cf.country || '') : '',
        region: same ? (cf.region || '') : '',
        city: same ? (cf.city || '') : '',
        isp: same ? (cf.asOrganization || '') : '',
        asn: same && cf.asn ? 'AS' + cf.asn : '',
        colo: cf.colo || ''
      };
      try {
        const j = await (await fetch('https://api.ip.sb/geoip/' + encodeURIComponent(ip))).json();
        if (j && j.country) {
          d.country = j.country;
          d.region = j.region || d.region;
          d.city = j.city || d.city;
          d.isp = j.organization || j.isp || d.isp;
          if (j.asn) d.asn = 'AS' + j.asn;
        }
      } catch (e) {}
      return new Response(JSON.stringify(d), { headers: { ...h, 'content-type': 'application/json; charset=utf-8' } });
    }
    if (u.pathname === '/api/ping') return new Response('ok', { headers: h });
    if (u.pathname === '/api/down') {
      let n = Math.min(+u.searchParams.get('bytes') || 25000000, 50000000);
      const c = new Uint8Array(65536);
      crypto.getRandomValues(c);
      const s = new ReadableStream({
        pull(ctrl) {
          if (n <= 0) return ctrl.close();
          const k = Math.min(n, c.length);
          ctrl.enqueue(c.subarray(0, k));
          n -= k;
        }
      });
      return new Response(s, { headers: { ...h, 'content-type': 'application/octet-stream' } });
    }
    if (u.pathname === '/api/up') {
      await req.arrayBuffer();
      return new Response('ok', { headers: h });
    }
    return env.ASSETS.fetch(req);
  }
};
