# The copy on Cloudflare

`inceptor.cybere.co` is this site, built at the root of its own name and served
by Cloudflare Workers as static files. `.github/workflows/cloudflare.yml`
publishes it when CI passes on `main`, next to GitHub Pages. A generated project
does not get any of this.

## Set it up, once

1. In Cloudflare, the account that holds `cybere.co`: **My Profile → API Tokens →
   Create Token → Edit Cloudflare Workers**. Limit it to that account and that zone.
2. In GitHub, **Settings → Secrets and variables → Actions**: the secret
   `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`. While the
   variable is missing, the job is skipped.
3. Do not create a DNS record for `inceptor`: the first publish creates it, and
   fails if one is already there.
4. **Actions → Deploy to Cloudflare → Run workflow**. It ends by asking the new
   address for the commit it published.
5. Redirect `http://` for this name. **SSL/TLS → Edge Certificates → Always Use
   HTTPS** does it for every name of the zone; a redirect rule does it for one.

If the publish fails on the custom domain, add it by hand in **Workers & Pages →
inceptor → Settings → Domains & Routes** and run the workflow again.

## Go back

Run the workflow with the SHA of an earlier commit of `main`, as for GitHub Pages
(`rollback.md`). To stop publishing there, delete the variable
`CLOUDFLARE_ACCOUNT_ID`; to take the site down, delete the Worker `inceptor` in
Cloudflare. GitHub Pages is not affected by either.

## Not yet done: the cut-over

Until a later change, `artemiop.com/inceptor/` serves the site too, the README and
the docs link there, and so do the registry addresses that `shadcn add` uses.
