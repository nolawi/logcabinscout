# Website deployment

Production URL: https://logcabinscout.com/
Application source and GitHub Pages repository: `nolawi/logcabinscout`

GitHub Pages uses **GitHub Actions** as its source. Configure
`logcabinscout.com` as the custom domain and enforce HTTPS once GitHub provisions
the certificate.

## DNS

The domain is registered at GoDaddy, but its DNS is hosted at Cloudflare
(nameservers `coraline.ns.cloudflare.com` and `piotr.ns.cloudflare.com`, since
2026-12-21). Edit records in the Cloudflare dashboard, not GoDaddy. The GitHub
Pages records must stay **DNS only** (grey cloud) so Pages can issue and serve
its HTTPS certificate. DNS points at GitHub Pages:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | nolawi.github.io |
| CNAME | madisoncova | nolawi.github.io (the [Madison County guide](https://github.com/nolawi/madisoncova)) |
| CNAME | ellacabin | nolawi.github.io |

A TXT record verifies the domain in Google Search Console. Leave email/MX and
other unrelated records alone. Reference:
https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Deploy

Website deployment is manual. Pushes to `main` do not update the live website.
Run `.github/workflows/deploy.yml` when a release is wanted. The workflow:

1. Installs locked dependencies on Node 22 and runs all tests.
2. Verifies the generated feed matches the reviewed source.
3. Builds and prerenders the collection, validates SEO output, and uploads only
   `dist/` as the Pages artifact.
4. Deploys through the `github-pages` environment using GitHub's short-lived token.

No PAT, cross-repository write access, or paid hosting service is needed. Build
failures prevent deployment. Deployments run in sequence, and only the deploy job
receives Pages write and identity-token permissions.

To redeploy the current remote `main`, use GitHub Actions → Deploy website → Run
workflow, or run `npm run deploy` with an authenticated GitHub CLI. Uncommitted or
unmerged local changes are not included in that deployment.

Vite's base is `/` because the app is hosted at the domain root. `public/CNAME`
records the domain; the repository's Pages settings control the active assignment.

## Verify and roll back

After a deployment, inspect its Actions result and open the live site on desktop.
Check the JS/CSS assets, `/listings.json`, property photos, search, sort, and reset.
External image hosts can fail independently; branded fallbacks remain available.

For the Instagram integration, verify that the homepage footer links to both
`/instagram/` and the `@logcabinscout` profile. Open `/instagram/` directly and
follow a sample cabin link and its corresponding Instagram post link.

To roll back, revert the relevant source commit on `main`, then manually run the
deployment workflow to publish the reverted app. GitHub manages the HTTPS certificate.

## Operations report

Run `npm run ops:report` from a checkout to print a Markdown report. It reads
the checked-out commit, the live listing feed, and public GitHub Actions run
summaries. Run it on current `main` to compare the intended production data
against the live feed. It does not need tokens or change listings, queues,
Instagram, or deployments.
