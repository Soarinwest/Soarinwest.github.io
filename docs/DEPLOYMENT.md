# Deployment

Target: repository `Soarinwest/Soarinwest.github.io` (public), branch `main`, folder `/` (root), served by GitHub Pages at https://sorenwestdonisvitch.com. DNS is at Namecheap.

Every step below is run by Soren, or by an assistant only with explicit authorization for that step.

## 1. Verify the domain with GitHub (before the site goes live)

Verification stops anyone else's GitHub Pages site from claiming the domain.

1. GitHub → profile picture → **Settings → Pages → Add a domain** → enter `sorenwestdonisvitch.com`.
2. GitHub shows a TXT record. In Namecheap → **Domain List → Manage → Advanced DNS → Add new record**:
   - Type `TXT Record`, Host `_github-pages-challenge-Soarinwest`, Value: the code GitHub shows, TTL Automatic.
3. Wait for propagation, then press **Verify** on GitHub. To check from a terminal:
   ```sh
   nslookup -type=TXT _github-pages-challenge-Soarinwest.sorenwestdonisvitch.com
   ```
   Keep the TXT record permanently.

## 2. First commit and push

From the repository root, after reviewing the file list:

```sh
git init -b main
git add -A
git status --short             # review: every file listed will be public
git diff --cached --stat
git commit -m "Initial production release of portfolio (Version 11)"
git remote add origin https://github.com/Soarinwest/Soarinwest.github.io.git
git push -u origin main
```

If the GitHub repository does not exist yet, create it first, public and with **no** README, license, or .gitignore: on github.com → New repository, or `gh repo create Soarinwest/Soarinwest.github.io --public`.
If the repository was created with a README or license, the push is rejected. Either delete those files on GitHub before pushing, or re-create the repository empty. Do not merge unrelated histories.

## 3. Enable GitHub Pages

Repository → **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, Branch **main**, Folder **/ (root)** → Save.

With an authenticated `gh` instead:
```sh
gh api -X POST repos/Soarinwest/Soarinwest.github.io/pages -f "source[branch]=main" -f "source[path]=/"
```

The site first appears at https://soarinwest.github.io/.

## 4. Custom domain

The committed `CNAME` file contains `sorenwestdonisvitch.com`. Confirm that **Settings → Pages → Custom domain** shows that value, and enter it there if not.

The custom domain on a `<user>.github.io` repository also applies to Pages project sites. A repository like `ecoscience` with Pages enabled would serve at `sorenwestdonisvitch.com/ecoscience/`.

## 5. Namecheap DNS

Namecheap → **Domain List → Manage**. First check that **Nameservers** is set to "Namecheap BasicDNS". Then go to **Advanced DNS**:

1. **Remove** leftover Adobe Portfolio or parking records for `@` and `www`. These include CNAMEs to `*.myportfolio.com` or Adobe hosts, URL Redirect records, and the default parking CNAME/A records. Keep the GitHub TXT record and any mail (MX/TXT/SPF) records you use.
2. **Add:**

| Type | Host | Value |
| --- | --- | --- |
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| AAAA Record | `@` | `2606:50c0:8000::153` |
| AAAA Record | `@` | `2606:50c0:8001::153` |
| AAAA Record | `@` | `2606:50c0:8002::153` |
| AAAA Record | `@` | `2606:50c0:8003::153` |
| CNAME Record | `www` | `soarinwest.github.io.` |

Check:
```sh
nslookup sorenwestdonisvitch.com
nslookup www.sorenwestdonisvitch.com
```
The apex should return the four 185.199.x.153 addresses, and `www` should resolve via `soarinwest.github.io`. Propagation usually takes minutes but can take up to 48 hours. GitHub redirects `www` to the apex automatically.

## 6. HTTPS

Once Settings → Pages reports the DNS check as successful, GitHub provisions a Let's Encrypt certificate (up to about an hour). Then tick **Enforce HTTPS**, or:
```sh
gh api -X PUT repos/Soarinwest/Soarinwest.github.io/pages -F https_enforced=true
```
If the certificate stalls, remove the custom domain in Settings, save, re-add it, and wait again.

## 7. Validate production

```sh
curl -sI https://sorenwestdonisvitch.com/ | head -1                 # 200
curl -sI http://sorenwestdonisvitch.com/ | grep -i location          # -> https://
curl -sI https://www.sorenwestdonisvitch.com/ | grep -i location     # -> apex
curl -sI https://sorenwestdonisvitch.com/art | head -1               # 200 (historical path)
curl -sI https://sorenwestdonisvitch.com/no-such-page | head -1      # 404 (custom page)
curl -s  https://sorenwestdonisvitch.com/robots.txt
curl -s  https://sorenwestdonisvitch.com/sitemap.xml | head -3
curl -sI https://soarinwest.github.io/ | grep -i location            # -> custom domain
```
Then, in a browser: open every page, use the Atlas controls, open an artwork, try the project and research filters, and test on a phone. Optionally submit `sitemap.xml` in Google Search Console, which needs a separate DNS TXT verification.

## Rollback

- **Bad content change:** `git revert <commit>` then `git push`. Pages redeploys in about a minute. Never force-push `main`.
- **Take the site offline:** Settings → Pages → Unpublish, or switch the source to None. DNS can stay.
- **Domain problems:** removing the custom domain in Settings serves the site at `soarinwest.github.io` again while DNS is fixed.
- Every deploy is a commit, so `git log` is the release history.
