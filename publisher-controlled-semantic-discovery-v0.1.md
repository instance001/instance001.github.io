# Publisher-Controlled Semantic Discovery

## Reducing Intermediary Dependency in LLM Web Navigation

**Fractal Media Infrastructure — Instance001**  
**Date:** 27 December 2026  
**Version:** 0.1  
**Classification:** Preliminary technical research note

## Abstract

As large language models increasingly become intermediaries between users and publicly available information, the discoverability of that information becomes dependent not only on its publication but also on the retrieval infrastructure available to the visiting model.

This introduces a potential dependency on third-party indexing, caching, content extraction and platform-specific navigation mechanisms.

Fractal Media Infrastructure (FMI) investigated whether publisher-maintained semantic destination maps could reduce this dependency using existing, inexpensive web technologies.

Preliminary experiments demonstrated successful autonomous navigation from the FMI homepage to a specific primary-source document using a plain-text semantic sitemap. Differences between LLM retrieval surfaces also indicated that maintaining multiple representations of the same destination inventory may improve accessibility.

The proposed architecture prioritises publisher ownership, model-agnostic compatibility, low implementation costs and minimal technical prerequisites.

## 1. Background

Traditional web discovery increasingly relies on intermediary services responsible for indexing, ranking and presenting publicly available information.

LLM-assisted discovery frequently inherits these dependencies.

A newly published repository, document or software capability may be publicly accessible at its source while remaining absent from the information surfaced by an LLM.

This creates a distinction between:

- Information being publicly available.
- Information being recognised by an intermediary.
- Information being discoverable by a visiting intelligence.

These conditions are not necessarily simultaneous.

FMI encountered this problem during an investigation into the external discoverability of its software ecosystem. An LLM correctly identified several architectural characteristics of Chatty-Cog but incorrectly concluded that the software did not contain a browser, despite browser functionality having already been implemented and documented.

The response further constructed a plausible architectural explanation for the absence of that functionality using FMI's local-first design philosophy.

This illustrates how incomplete or outdated retrieval can contribute to confident but incorrect conclusions.

## 2. The Intermediary Latency Tax

We introduce the descriptive term **intermediary latency tax** to refer to the additional delay between information becoming publicly available and that information becoming discoverable through an intermediary-dependent retrieval pathway.

This delay may arise from:

- Search-engine indexing schedules.
- Cached or outdated representations.
- Repository discovery delays.
- Content extraction limitations.
- Incomplete traversal of available documentation.
- Platform-specific retrieval restrictions.

The proposed approach does not eliminate all retrieval latency. Instead, it seeks to remove third-party recognition as a necessary prerequisite for discovering newly published information once a visitor has reached a publisher-controlled entry point.

## 3. Proposed Architecture

The publisher maintains a canonical semantic destination registry containing, at minimum:

- Destination title.
- Absolute destination URL.
- Concise factual description.

The registry provides a navigational representation of the publisher's information environment.

Unlike a conventional crawler-oriented sitemap, its primary purpose is to help a visiting intelligence understand the relevance of available destinations and select an appropriate primary source.

The architecture separates three responsibilities:

1. **Initial discovery:** Any mechanism through which a visitor encounters the publisher.
2. **Semantic navigation:** Publisher-maintained information describing available destinations.
3. **Information retrieval:** The visiting intelligence accessing and interpreting the selected source.

Search engines remain useful initial discovery mechanisms but need not mediate every subsequent navigational decision.

## 4. Implementation

FMI implemented a canonical destination registry covering 18 public website destinations.

The initial implementation generated two representations:

- A standalone JSON destination inventory.
- An identical non-executable JSON block embedded within each public content page.

Following preliminary retrieval experiments, a third representation was introduced:

- A standalone plain-text semantic sitemap, linked through a small visible footer hyperlink.

The plain-text representation was published at:

https://instance001.github.io/llm-semantic-site-map.txt

The structured inventory was published at:

https://instance001.github.io/data/site-destinations.json

All representations derive from the same canonical inventory to minimise maintenance overhead and prevent discrepancies.

The implementation does not require model-specific APIs, inference infrastructure, browser-side execution or instructions directing visiting models to adopt particular conclusions.

## 5. Preliminary Experiments

### 5.1 Embedded structured metadata

Google AI Mode reported that it could not inspect the embedded JSON block through its available retrieval mechanism.

A subsequent ChatGPT experiment also reported that ordinary page extraction omitted the embedded block. However, explicit retrieval of the raw HTML source successfully exposed its presence.

These observations suggest that structured metadata embedded in otherwise accessible pages may not survive every content extraction pathway.

### 5.2 Direct inventory retrieval

Google AI Mode demonstrated knowledge consistent with portions of the standalone inventory while reporting that it could not retrieve the file directly.

It also incorrectly attributed the information to content supplied by the user, when the user had supplied a URL rather than the inventory itself.

The precise retrieval pathway could not be independently established.

This result was therefore treated as ambiguous rather than as confirmed successful direct retrieval.

### 5.3 Plain-text semantic sitemap

A fresh ChatGPT temporary session successfully retrieved the plain-text sitemap, identified the requested destination and provided a source citation.

This demonstrated that the representation was consumable through at least one general-purpose LLM retrieval surface.

### 5.4 Autonomous navigation

A further experiment supplied a fresh ChatGPT temporary session with the following request:

> Starting from https://instance001.github.io/, find the official Chatty-Venture privacy policy. Summarize its main points and cite the policy.

The prompt did not identify the sitemap, its filename or the destination URL.

The responding model reported the following navigation pathway:

FMI homepage → Semantic Site Map (LLM) → Chatty-Venture Privacy Policy.

It successfully identified, summarised and cited the official policy.

The model additionally reported encountering an older cached directory that did not include Chatty-Venture. This did not prevent successful discovery through the publisher-maintained semantic map.

This constitutes a preliminary successful end-to-end demonstration of the proposed navigation mechanism.

The experiment does not independently establish every internal retrieval operation performed by the model or its supporting infrastructure.

## 6. Representation Diversity

The experiments indicated that different LLM retrieval surfaces may have different capabilities and limitations.

Rather than attempting to establish a single universally superior representation, FMI proposes maintaining multiple representations generated from one canonical destination registry.

These may include:

| Representation | Intended accessibility pathway |
|---|---|
| Embedded JSON | Raw document inspection and structured agents |
| Standalone JSON | Programmatic retrieval and deterministic parsing |
| Plain-text semantic sitemap | General-purpose text retrieval |
| llms.txt | Systems recognising that filename convention |
| Rendered HTML directory | Human visitors and rendered-content retrieval |
| HTML discovery metadata | Metadata-aware tools |
| Conventional XML sitemap | Traditional crawler infrastructure |

At the time of writing, the initial JSON and plain-text representations have been implemented and tested. The additional representations constitute a proposed compatibility expansion.

The objective is not to require visiting intelligences to conform to a particular protocol. It is to accommodate the diversity of their existing retrieval capabilities.

## 7. Application to Software Repositories

The same architecture may be extended to public software repositories.

Repository-level semantic maps could identify:

- Project purpose and scope.
- Architectural documentation.
- Feature-specific documentation.
- Implementation locations.
- Test suites.
- Related projects and dependencies.

A publisher-controlled website could additionally maintain an ecosystem-level registry linking to these repository-level maps.

This would provide a hierarchical navigation environment through which a visiting intelligence could move from general organisational discovery to specific technical documentation.

New repositories and capabilities could be added to the publisher's registry immediately following publication, without requiring their prior recognition by a third-party search index.

This does not overcome restrictions preventing retrieval of the underlying repository content. However, it separates knowledge of the repository's existence and structure from the platform responsible for hosting it.

## 8. Design Principles

The proposed architecture is guided by the following principles:

**Publisher ownership.** The publisher retains responsibility for describing and maintaining its own information environment.

**Model independence.** No particular LLM provider or proprietary integration is required.

**Representation breadth.** Multiple equivalent formats accommodate different retrieval capabilities.

**Minimal infrastructure.** Existing static web technologies are preferred over unnecessary computational or service dependencies.

**Human accessibility.** Discovery mechanisms should remain legitimate, accessible and unobtrusive to human visitors.

**Semantic neutrality.** Destination descriptions should explain what information is available rather than instruct visiting intelligences what conclusions to reach.

**Primary-source preservation.** The semantic map facilitates discovery of source material rather than replacing that material with an authoritative interpretation.

**Maintainability.** All representations should derive from a single canonical registry.

## 9. Limitations

These observations are preliminary and do not constitute a controlled comparative benchmark.

The experiments cannot establish:

- Universal compatibility across LLM providers.
- The precise internal retrieval pathways used by each tested system.
- Consistent autonomous sitemap discovery across repeated sessions.
- Quantified reductions in retrieval latency or computational expenditure.
- Successful navigation where destination access is explicitly restricted.

Publisher-maintained descriptions may also become outdated, inaccurate or misleading. Semantic maps do not remove the need for source verification.

Further investigation should distinguish successful retrieval, accurate interpretation, autonomous navigation and the reliability of model-reported provenance.

## 10. Further Research

Potential extensions include:

- Repeated fresh-session navigation experiments across multiple LLM providers.
- Comparative testing of different sitemap representations.
- Measuring discovery latency following publication of new destinations.
- Repository-level semantic mapping.
- Hierarchical navigation across interconnected project ecosystems.
- Measuring retrieval steps, accuracy and resource expenditure against conventional search-dependent discovery.

Particular attention should be given to whether the visiting intelligence can discover and use a semantic map without being explicitly informed of its existence.

## 11. Conclusion

The increasing intelligence of web visitors may reduce, rather than increase, the complexity required of publisher-side discovery infrastructure.

A visiting LLM already possesses the capacity to interpret descriptions, assess relevance and select destinations. Providing that intelligence with a clear representation of the available information environment may therefore be sufficient to improve navigation without introducing another computational intermediary.

The preliminary FMI experiments demonstrate that a simple publisher-maintained plain-text sitemap can support autonomous navigation to a primary source through at least one contemporary LLM retrieval surface.

The broader architectural proposition is that publication and discoverability need not remain exclusively coupled to third-party indexing infrastructure.

Search engines can remain valuable points of entry without necessarily remaining obligatory intermediaries throughout the discovery process.

The underlying technologies are not novel. Static text files, structured data, hyperlinks and manually maintained directories have existed for decades.

Their application to contemporary LLM navigation represents an opportunity to reconsider the value of established web primitives in an increasingly intelligence-mediated information environment.

Sometimes the appropriate response to increasingly sophisticated technology is not increasingly sophisticated infrastructure, but a simpler and more accessible information environment.

---

**Implementation reference:**  
https://github.com/instance001/instance001.github.io

**Public demonstration:**  
https://instance001.github.io/

**Research and development:**  
Fractal Media Infrastructure — Instance001  
Human–AI collaborative research.
