# Graph Report - valuecon-site  (2026-12-10)

## Corpus Check
- 90 files · ~4,720,074 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 73 file(s) not represented in the graph (top: .wt 26, .css 25, (none) 4)

## Summary
- 440 nodes · 934 edges · 20 communities (19 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- chatReplies.ts
- package.json
- content.ts
- compilerOptions
- compilerOptions
- App.tsx
- .oxlintrc.json
- VALUECON Website
- react
- tsconfig.json
- HomePage.tsx
- routes/auth.js
- dependencies
- VALUECON API
- ProductsHeroStage.tsx
- build-catalog.mjs
- aisensy.js
- Navbar.tsx
- certifications.ts
- LpcbPage.tsx

## God Nodes (most connected - your core abstractions)
1. `useReveal()` - 28 edges
2. `react` - 27 edges
3. `react-router-dom` - 21 edges
4. `App()` - 19 edges
5. `useShop()` - 18 edges
6. `compilerOptions` - 18 edges
7. `replyFromCatalogue()` - 17 edges
8. `compilerOptions` - 15 edges
9. `productById()` - 14 edges
10. `formatInr()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `ChatWidget()`  [EXTRACTED]
  src/App.tsx → src/layout/ChatWidget/ChatWidget.tsx
- `App()` --calls--> `Navbar()`  [EXTRACTED]
  src/App.tsx → src/layout/Navbar/Navbar.tsx
- `App()` --calls--> `AboutPage()`  [EXTRACTED]
  src/App.tsx → src/pages/AboutPage.tsx
- `App()` --calls--> `CertificationsPage()`  [EXTRACTED]
  src/App.tsx → src/pages/CertificationsPage.tsx
- `App()` --calls--> `HomePage()`  [EXTRACTED]
  src/App.tsx → src/pages/HomePage.tsx

## Import Cycles
- None detected.

## Communities (20 total, 1 thin omitted)

### Community 0 - "chatReplies.ts"
Cohesion: 0.15
Nodes (30): chatApi, blobOf(), cableProducts(), CANONICAL, categoryLink(), ChatLink, ChatReply, closestCanonical() (+22 more)

### Community 1 - "package.json"
Cohesion: 0.04
Nodes (45): allowScripts, onnxruntime-node@1.17.3, sharp@0.32.6, sharp@0.35.6, dependencies, react, react-dom, react-icons (+37 more)

### Community 2 - "content.ts"
Cohesion: 0.13
Nodes (14): aboutIso, aboutPage, aboutParagraphs, whyChoose, contact, footerPages, footerProducts, social (+6 more)

### Community 3 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 4 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 5 - "App.tsx"
Cohesion: 0.10
Nodes (45): react, react-router-dom, App(), ScrollManager(), ImportedProduct, importedProducts, notofire2026Products, baseProducts (+37 more)

### Community 6 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 7 - "VALUECON Website"
Cohesion: 0.40
Nodes (4): Folder structure, Run locally, Tech stack, VALUECON Website

### Community 8 - "react"
Cohesion: 0.15
Nodes (19): api(), ApiOrder, ApiUser, authApi, getToken(), setToken(), shopApi, AuthModal() (+11 more)

### Community 10 - "HomePage.tsx"
Cohesion: 0.10
Nodes (26): three, asset(), exhibitions, productCards, trendingProducts, useCylinderDrag(), wrapFloat(), wrapIndex() (+18 more)

### Community 11 - "routes/auth.js"
Cohesion: 0.06
Nodes (41): cors, dotenv, express, jsonwebtoken, mongoose, morgan, nodemailer, name (+33 more)

### Community 12 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, cors, dotenv, express, jsonwebtoken, mongodb-memory-server, mongoose, morgan (+1 more)

### Community 13 - "VALUECON API"
Cohesion: 0.33
Nodes (5): Auth, Sensay, Setup, Shop (auth required), VALUECON API

### Community 14 - "ProductsHeroStage.tsx"
Cohesion: 0.39
Nodes (7): CapState, easeOutCubic(), ITEMS, ProductsHeroStage(), Props, timelineForHold(), wrapIndex()

### Community 15 - "build-catalog.mjs"
Cohesion: 0.10
Nodes (14): mongodb-memory-server, sharp, blurb, dataFile, outDir, result, root, seen (+6 more)

### Community 16 - "aisensy.js"
Cohesion: 0.57
Nodes (5): destinationDigits(), isAisensyConfigured(), providerError(), sendAisensyOtp(), sendWhatsAppOtp()

### Community 17 - "Navbar.tsx"
Cohesion: 0.17
Nodes (13): react-icons, ApiAddress, brand, navLinks, AddressPicker(), LABELS, Navbar(), MarqueeItem() (+5 more)

### Community 19 - "certifications.ts"
Cohesion: 0.24
Nodes (9): approvalLogos, certificateDocs, certOverviewCards, certRow1, certRow2, CertificationsPage(), ShieldIcon(), Certifications() (+1 more)

### Community 23 - "LpcbPage.tsx"
Cohesion: 0.70
Nodes (3): aboutLpcb, lpcbHero, lpcbProducts

## Knowledge Gaps
- **8 isolated node(s):** `swiper`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 159 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `sharp` connect `build-catalog.mjs` to `package.json`?**
  _High betweenness centrality (0.288) - this node is a cross-community bridge._
- **What connects `swiper`, `@types/node`, `@types/react` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `chatReplies.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14717741935483872 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.tsx` to `chatReplies.ts`, `package.json`, `content.ts`, `react`, `HomePage.tsx`, `ProductsHeroStage.tsx`, `Navbar.tsx`, `certifications.ts`?**
  _High betweenness centrality (0.268) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.tsx` to `chatReplies.ts`, `package.json`, `content.ts`, `HomePage.tsx`, `Navbar.tsx`, `LpcbPage.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Should `content.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1330049261083744 - nodes in this community are weakly interconnected._