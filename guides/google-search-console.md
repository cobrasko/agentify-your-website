# Set up Google Search Console

_Checked against the help pages on December 30, 2026._

It shows which searches bring people to your site and which of your pages Google knows. It is free and adds nothing visible to your site. Allow ten minutes, plus some waiting.

1. Open [Search Console](https://search.google.com/search-console) and sign in with your Google account.
2. Open the property menu at the top left, choose "Add property", then "Website property".
3. Choose **Domain** and enter your address without `https://` and without `www`, for example `example.com`. This covers every address of your site.
4. Google shows a text that starts with `google-site-verification=`. Copy it.
5. Sign in where your domain is managed and find the DNS records. Add a record of type `TXT`, name `@` (or leave it empty), with the copied text as value. Don't change other records, some of them keep your email working.
6. Back in Search Console, click "Verify". If it fails, wait a day or two and try again. Keep the record, or the verification is lost.
7. Open "Sitemaps", enter the address of your sitemap, often `https://example.com/sitemap.xml` and click "Submit". The status should become "Success".

Can't change DNS records? Choose "URL prefix" in step 3 instead and verify with the HTML tag or with your Google Analytics account.

First numbers show up after a few days.

**Help pages:** [add a property](https://support.google.com/webmasters/answer/34592), [verify ownership](https://support.google.com/webmasters/answer/9008080), [sitemaps](https://support.google.com/webmasters/answer/7451001)
