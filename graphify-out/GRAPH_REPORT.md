# Graph Report - valuecon-site  (2026-12-14)

## Corpus Check
- 94 files · ~4,722,723 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 74 file(s) not represented in the graph (top: .wt 26, .css 26, (none) 4)

## Summary
- 466 nodes · 1029 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd6d29bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- chatReplies.ts
- package.json
- aisensy.js
- compilerOptions
- compilerOptions
- App.tsx
- .oxlintrc.json
- VALUECON Website
- react
- tsconfig.json
- content.ts
- routes/auth.js
- dependencies
- VALUECON API
- ProductsHeroStage.tsx
- build-catalog.mjs
- react

## God Nodes (most connected - your core abstractions)
1. `useReveal()` - 30 edges
2. `react` - 29 edges
3. `react-router-dom` - 23 edges
4. `App()` - 20 edges
5. `useShop()` - 20 edges
6. `compilerOptions` - 18 edges
7. `replyFromCatalogue()` - 17 edges
8. `compilerOptions` - 15 edges
9. `productById()` - 14 edges
10. `ShopProvider()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `ChatWidget()`  [EXTRACTED]
  src/App.tsx → src/layout/ChatWidget/ChatWidget.tsx
- `App()` --calls--> `FloatingActions()`  [EXTRACTED]
  src/App.tsx → src/layout/FloatingActions/FloatingActions.tsx
- `App()` --calls--> `Navbar()`  [EXTRACTED]
  src/App.tsx → src/layout/Navbar/Navbar.tsx
- `App()` --calls--> `AboutPage()`  [EXTRACTED]
  src/App.tsx → src/pages/AboutPage.tsx
- `App()` --calls--> `AddressesPage()`  [EXTRACTED]
  src/App.tsx → src/pages/AddressesPage.tsx

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "chatReplies.ts"
Cohesion: 0.13
Nodes (33): chatApi, contact, whatsappSendUrl(), blobOf(), cableProducts(), CANONICAL, categoryLink(), ChatLink (+25 more)

### Community 1 - "package.json"
Cohesion: 0.04
Nodes (45): allowScripts, onnxruntime-node@1.17.3, sharp@0.32.6, sharp@0.35.6, dependencies, react, react-dom, react-icons (+37 more)

### Community 2 - "aisensy.js"
Cohesion: 0.57
Nodes (5): destinationDigits(), isAisensyConfigured(), providerError(), sendAisensyOtp(), sendWhatsAppOtp()

### Community 3 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 4 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 5 - "App.tsx"
Cohesion: 0.08
Nodes (55): react-router-dom, App(), ScrollManager(), ImportedProduct, importedProducts, aboutLpcb, isLpcbCatalogueProduct(), LPCB_CATEGORY (+47 more)

### Community 6 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 7 - "VALUECON Website"
Cohesion: 0.40
Nodes (4): Folder structure, Run locally, Tech stack, VALUECON Website

### Community 8 - "react"
Cohesion: 0.09
Nodes (35): api(), ApiAddress, ApiOrder, ApiUser, authApi, getToken(), setToken(), shopApi (+27 more)

### Community 10 - "content.ts"
Cohesion: 0.09
Nodes (28): three, aboutIso, aboutPage, aboutParagraphs, whyChoose, exhibitions, AboutPage(), WordByWord() (+20 more)

### Community 11 - "routes/auth.js"
Cohesion: 0.06
Nodes (43): cors, dotenv, express, jsonwebtoken, mongoose, morgan, nodemailer, name (+35 more)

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

### Community 16 - "react"
Cohesion: 0.08
Nodes (30): react, react-icons, asset(), brand, approvalLogos, certificateDocs, certOverviewCards, certRow1 (+22 more)

## Knowledge Gaps
- **8 isolated node(s):** `swiper`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 162 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `sharp` connect `build-catalog.mjs` to `package.json`?**
  _High betweenness centrality (0.282) - this node is a cross-community bridge._
- **What connects `swiper`, `@types/node`, `@types/react` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `chatReplies.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12912912912912913 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `chatReplies.ts`, `package.json`, `App.tsx`, `react`, `content.ts`, `ProductsHeroStage.tsx`?**
  _High betweenness centrality (0.271) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.tsx` to `chatReplies.ts`, `package.json`, `react`, `content.ts`, `react`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._