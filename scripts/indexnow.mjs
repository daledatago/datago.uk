// Tells IndexNow (Bing and the other engines that share it) which pages to read again.
// Run after a production deploy: npm run indexnow
// The key is public by design: it is served at https://datago.uk/<key>.txt so the
// engines can check that the caller controls the site.
const HOST = 'datago.uk'
const KEY = '5b63462161ff02f6341b6e9da280940f'
const dryRun = process.argv.includes('--dry-run')

const res = await fetch(`https://${HOST}/sitemap.xml`)
if (!res.ok) throw new Error(`sitemap.xml answered ${res.status}`)
const urlList = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (urlList.length === 0) throw new Error('sitemap.xml lists no addresses')

const keyFile = await fetch(`https://${HOST}/${KEY}.txt`)
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) {
  throw new Error('the key file is not live yet, so nothing was sent')
}

if (dryRun) {
  console.log(`dry run: would send ${urlList.length} addresses`)
  process.exit(0)
}

const sent = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
})
console.log(`IndexNow answered ${sent.status} for ${urlList.length} addresses`)
if (sent.status !== 200 && sent.status !== 202) process.exit(1)
