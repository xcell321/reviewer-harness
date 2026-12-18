# Approach, CAP, availability

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

### Start with the problem, not the stack
1. **Scope first.** Before designing anything, pin down users, use cases, inputs/outputs, expected data volume, requests/second, and read-to-write ratio. A design without constraints is guesswork.
*Source: donnemartin/system-design-primer — `README.md`, "How to approach a system design interview question", Step 1*

2. **Sketch a high-level design** of the main components and their connections, and justify each choice. If you can't justify a component, it doesn't belong yet.
*Source: donnemartin/system-design-primer — `README.md`, "How to approach", Step 2*

3. **Design core components in depth** (e.g. for a URL shortener: hash generation, collision handling, storage choice, lookup path). The happy path is easy — the core component is where designs fail.
*Source: donnemartin/system-design-primer — `README.md`, "How to approach", Step 3*

4. **Scale last.** Identify bottlenecks against the constraints, then apply load balancing, horizontal scaling, caching, and sharding as needed — every choice is a trade-off, so state what you give up.
*Source: donnemartin/system-design-primer — `README.md`, "How to approach", Step 4*

5. **Latency is time per action; throughput is actions per unit of time.** Aim for maximal throughput with acceptable latency — do not optimize one while ignoring the other.
*Source: donnemartin/system-design-primer — `README.md`, "Latency vs throughput"*

6. **Use back-of-the-envelope math** (powers-of-two table, latency numbers) to sanity-check estimates before committing to a design. 1 KB ≈ 10³, 1 MB ≈ 10⁶, 1 GB ≈ 10⁹, 1 TB ≈ 10¹² bytes — rough sizing first, precise calculation second.
*Source: donnemartin/system-design-primer — `README.md`, "Appendix" (powers of two) and "How to approach"*

### CAP theorem — pick your trade-off
7. **In a distributed system you can only guarantee two of consistency, availability, partition tolerance** — and since networks are unreliable, partition tolerance is effectively mandatory, so the real choice is consistency vs availability.
*Source: donnemartin/system-design-primer — `README.md`, "CAP theorem"*

8. **Choose CP** (consistency + partition tolerance) when the business needs atomic reads and writes; a partitioned node may time out. Money movement, inventory counts, seat reservations.
*Source: donnemartin/system-design-primer — `README.md`, "CAP theorem" (CP)*

9. **Choose AP** (availability + partition tolerance) when the system must keep working despite errors or when eventual consistency is acceptable; reads may return stale data. Feeds, likes, comments.
*Source: donnemartin/system-design-primer — `README.md`, "CAP theorem" (AP)*

10. **Weak consistency:** after a write, reads may or may not see it (best effort). Fits real-time use cases — VoIP, video chat, multiplayer games (e.g. memcached).
*Source: donnemartin/system-design-primer — `README.md`, "Consistency patterns" (weak)*

11. **Eventual consistency:** after a write, reads will eventually see it (typically within ms); data replicates asynchronously. Fits highly available systems — DNS, email.
*Source: donnemartin/system-design-primer — `README.md`, "Consistency patterns" (eventual)*

12. **Strong consistency:** after a write, reads will see it; data replicates synchronously. Fits systems that need transactions — filesystems, RDBMS.
*Source: donnemartin/system-design-primer — `README.md`, "Consistency patterns" (strong)*

### Availability — design for failure
13. **Active-passive fail-over:** heartbeats between active and standby; if the heartbeat stops, the passive takes over the active's IP. Only the active handles traffic; downtime depends on hot vs cold standby.
*Source: donnemartin/system-design-primer — `README.md`, "Availability patterns" (active-passive)*

14. **Active-active fail-over:** both servers handle traffic and spread the load; public-facing needs DNS aware of both IPs, internal-facing needs app logic aware of both.
*Source: donnemartin/system-design-primer — `README.md`, "Availability patterns" (active-active)*

15. **Fail-over costs real things:** extra hardware and complexity, plus possible data loss if the active fails before new writes replicate to the passive.
*Source: donnemartin/system-design-primer — `README.md`, "Availability patterns" (disadvantages)*

16. **Availability is measured in 9s:** 99.9% ("three 9s") allows 8h 45m downtime/year; 99.99% ("four 9s") allows 52m 35s/year. Name the target before designing — "high availability" without a number means nothing.
*Source: donnemartin/system-design-primer — `README.md`, "Availability in numbers"*

17. **Components in sequence multiply availability down:** two 99.9% components in sequence = 99.8% total. Every hop in the chain costs you.
*Source: donnemartin/system-design-primer — `README.md`, "Availability in parallel vs in sequence"*

18. **Components in parallel multiply availability up:** two 99.9% components in parallel = 99.9999% total — use redundancy to raise availability.
*Source: donnemartin/system-design-primer — `README.md`, "Availability in parallel vs in sequence"*

