# Service-page keywords, Google guidance and off-site checklist (services hub + 21 service pages)
Version: n/a (site is Next.js 16 static export; no library answer depends on this brief)

Answer: Keyword volumes were not obtainable (no keyword-tool data in search results), so every phrase below is a guess unless marked. Google's current guidance: write for people, make authorship clear, keep structured data to types Google still uses (BreadcrumbList, Organization, LocalBusiness; FAQ rich results are gone, Service/ProfessionalService/Person give no rich result), and submit a sitemap. The biggest levers are off-site: Search Console, a consistent sameAs profile set, and published case studies.

## 1. Keywords, titles and meta intent (guesses unless marked)
Titles avoid the word "fractional" (per the user's edit request). Titles are ≤ 60 chars.

| Service | Plain-language search (non-technical) | Technical phrase | Title | Meta intent |
|---|---|---|---|---|
| Software architecture & system design | hire someone to plan my app | software architect freelance | Software Architect for Hire \| System Design | outcome for founders, then deliverables |
| Microservices / event-driven | my app slows down as it grows | microservices consultant | Microservices & Event-Driven Architecture Consultant | fix scaling problems, name the stack |
| Architecture & code review | get a second opinion on my developer's code | code review service | Code & Architecture Review for Startups | audit in days, written report |
| RAG assistant / AI knowledge base | build an AI chatbot for my website | RAG chatbot developer | AI Chatbot Developer \| RAG Knowledge Base | answers from your own documents |
| Voice AI agents | AI phone assistant for my business | voice AI agent developer | AI Voice Agent Developer for Business Calls | answer and book calls 24/7 |
| Agentic AI / LLM integration | automate my business with AI | LLM integration developer | AI Automation & LLM Integration for Businesses | cut manual work, plain examples |
| LLM guardrails & evals | make sure my AI bot stops making things up | LLM evaluation guardrails | LLM Guardrails & AI Evals for Production | safe, tested AI before launch |
| AI-assisted dev workflow | help my dev team use AI tools safely | AI coding workflow setup | AI-Assisted Development Workflow Setup | faster teams, guardrails included |
| Smart contract & dApp | hire someone to build a crypto app | Solidity developer for hire | Smart Contract & dApp Developer for Hire | build and ship on-chain apps |
| Tokenomics & token launch | how do I create my own crypto token | tokenomics design consultant | Tokenomics Design & Token Launch Consultant | supply, incentives, launch plan |
| Crypto wallet | build a crypto wallet app | custom crypto wallet development | Custom Crypto Wallet Development | secure, custom wallet builds |
| Blockchain traceability | track where my products come from | blockchain supply chain traceability | Blockchain Traceability for Supply Chains | verifiable product history |
| MVP & full-stack product | hire a developer to build my app | MVP full-stack developer | MVP & Full-Stack App Development for Startups | idea to launch, fixed scope |
| React Native mobile app | build an iPhone and Android app | React Native developer for hire | React Native Mobile App Developer for Hire | one codebase, both stores |
| Marketplace & e-commerce | build an online store or marketplace | marketplace platform development | Marketplace & E-commerce Development | sellers, buyers, payments |
| AWS cost optimisation | reduce my AWS bill | AWS cost optimization consultant | AWS Cost Optimisation Consultant \| Lower Bills | audit, savings, no downtime |
| Cloud architecture & scalability | my app crashes when traffic grows | scalable cloud architecture consultant | Cloud Architecture & Scalability Consultant | handle growth without rewrites |
| CI/CD & DevOps | deploy my app automatically | CI/CD pipeline consultant | CI/CD & DevOps Consultant for Startups | releases in minutes, not days |
| System design mentoring | prepare for system design interviews | system design mentor | System Design Mentoring for Engineers | 1:1 sessions, clear outcomes |
| Tech lead coaching | help my engineers grow | tech lead coaching | Tech Lead Coaching for Engineering Teams | leadership habits, measurable |
| Team workshops | train my team on AI | AI workshop for engineering teams | AI & Engineering Workshops for Teams | hands-on, tailored to your stack |

Evidence: "AI chatbot development" is a named skill in Upwork's 2026 fastest-growing list (+71%). "AI Agent Development" and "Web3" appear only as skill tags, not confirmed categories. Other phrases are guesses; test them in Search Console once live.

## 2. Google guidance (2025–2026)
- **Helpful content / E-E-A-T:** trust is the most important element. Use clear authorship, bylines linking to your background, transparent sourcing, and first-hand experience. Avoid search-first mass content. Disclose AI use where readers would wonder; never fabricate credentials. [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- **AI Overviews / AI Mode:** no special markup, llms.txt or Markdown files needed; Google ignores llms.txt. Standard SEO applies. [AI features](https://developers.google.com/search/docs/appearance/ai-features)
- **Titles:** descriptive, concise, no keyword stuffing, no identical boilerplate titles, brand with a delimiter. No length limit, but truncated on mobile. Google's page does not cover meta descriptions. [Title links](https://developers.google.com/search/docs/appearance/title-link)
- **Structured data:**
  - BreadcrumbList: supported; needs ≥2 ListItem entries. [Breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
  - Organization: supported; sameAs recommended (social/profile links). [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization)
  - LocalBusiness: supported; requires address and name. Not suitable for a remote business without a real address; do not invent one. [Local business](https://developers.google.com/search/docs/appearance/structured-data/local-business)
  - FAQPage: no longer shown as rich result; reports say it ended in 2026 (secondary coverage, dates vary). Keep visible FAQs for users, don't rely on markup for clicks. [FAQ page](https://developers.google.com/search/docs/appearance/structured-data/faqpage), [SEJ](https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429/)
  - Service, ProfessionalService, Person: not in Google's supported gallery (no rich result). Valid schema.org is fine for entity clarity (my inference, not a Google claim). [Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)
- **Images:** descriptive alt text matching context, no keyword stuffing; short filenames; image sitemap; text near images. Put key service info in text, not only inside diagrams. [Google Images](https://developers.google.com/search/docs/appearance/google-images)
- **Sitemap:** submit in Search Console or via robots.txt. Google ignores priority and changefreq; lastmod only if accurate. [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- **Core Web Vitals:** INP good ≤ 200 ms (75th percentile). LCP and CLS thresholds were not confirmed in the fetched page (unverified; commonly 2.5 s and 0.1). [web.dev INP](https://web.dev/articles/inp)

## 3. Human-only off-site checklist (ranked by impact)
1. **Search Console:** verify the domain, submit the sitemap, request indexing on the hub and each service page. Check queries after 2–4 weeks.
2. **Case studies:** one published outcome per service (problem, your role, result). This is the strongest E-E-A-T signal and the best link target.
3. **sameAs profiles:** LinkedIn, GitHub, Upwork, and any Web3 profiles, with the same name and photo, linked from the site.
4. **Google Business Profile:** Google's rules allow service-area businesses with no storefront (hide address, ≤20 areas, no radius). A worldwide remote freelancer may not fit this; check eligibility before creating one. Impact: local searches only.
5. **Directories:** Clutch, GoodFirms, and similar, plus guest posts or talks that link back.
6. **Bing Webmaster Tools:** same sitemap, lower priority.

Caveats: keyword volumes unverified; LCP/CLS thresholds unverified; FAQ removal dates come from secondary sources.
Sources: as linked above.

_Cached from 20261221-2304-services-pages on 2026-12-21._
