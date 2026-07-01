---------------------------- MODULE OverlayStates ----------------------------
(***************************************************************************)
(* Formal state model of the liquidus admin command overlay and a CSA      *)
(* (customer-service agent) driving it through routine record management.  *)
(*                                                                         *)
(* TLC explores every interleaving of a CSA's actions — open, type,        *)
(* await response, open a record, escape, close — which is precisely       *)
(* "simulate what a CSA might be doing." The invariants below encode the   *)
(* spec's contract and instrumentation requirements. The F3 statelessness  *)
(* finding appears as a REFUTED invariant when Backend = "Stateless".      *)
(***************************************************************************)
EXTENDS Naturals, FiniteSets

CONSTANTS Records,   \* record ids a CSA can look up (TLC model values)
          Backend,   \* "Live" | "Stateless"  (the Prism mock is "Stateless")
          Bearer,    \* TRUE iff a presence-only credential is configured (F4)
          MaxSeq     \* keystroke bound, for finite model checking

VARIABLES mode,       \* "Closed" | "Command" | "Lookup" | "Record"
          seq,        \* monotone keystroke token (the debounce sequence)
          inflight,   \* set of issued lookups awaiting a response
          shown,      \* what the panel renders: a Record | "Commands" | "None"
          shownSeq,   \* the seq that produced `shown`
          shownQuery, \* the query that produced `shown` (a Record | "None")
          prov        \* TRUE iff the rendered panel carries a governance tuple

vars == <<mode, seq, inflight, shown, shownSeq, shownQuery, prov>>

Modes   == {"Closed", "Command", "Lookup", "Record"}
Panels  == Records \cup {"None", "Commands"}
Request == [q : Records, s : 0..MaxSeq]

TypeInvariant ==
  /\ mode \in Modes
  /\ seq \in 0..MaxSeq
  /\ inflight \subseteq Request
  /\ shown \in Panels
  /\ shownSeq \in 0..MaxSeq
  /\ shownQuery \in Records \cup {"None"}
  /\ prov \in BOOLEAN

Init ==
  /\ mode = "Closed" /\ seq = 0 /\ inflight = {}
  /\ shown = "None" /\ shownSeq = 0 /\ shownQuery = "None" /\ prov = FALSE

\* Cmd/Ctrl-J from the closed state: the palette opens on the command registry,
\* which is stamped with the pinned spec SHA (prov = TRUE).
Open ==
  /\ mode = "Closed"
  /\ mode' = "Command" /\ shown' = "Commands" /\ prov' = TRUE /\ shownSeq' = seq
  /\ UNCHANGED <<seq, inflight, shownQuery>>

\* CSA selects a lookup command (e.g. "Find orders").
Activate ==
  /\ mode = "Command"
  /\ mode' = "Lookup" /\ shown' = "None" /\ prov' = FALSE /\ shownQuery' = "None"
  /\ UNCHANGED <<seq, inflight, shownSeq>>

\* CSA types a query; with a credential a debounced request is tagged with the
\* new seq. (Contract: presence-only bearer, fixture F4.)
Type(q) ==
  /\ mode = "Lookup" /\ q \in Records /\ seq < MaxSeq /\ Bearer
  /\ seq' = seq + 1
  /\ inflight' = inflight \cup {[q |-> q, s |-> seq + 1]}
  /\ UNCHANGED <<mode, shown, shownSeq, shownQuery, prov>>

\* Without a credential the contract answers 401; no request is issued.
TypeNoCred(q) ==
  /\ mode = "Lookup" /\ q \in Records /\ seq < MaxSeq /\ ~Bearer
  /\ seq' = seq + 1 /\ shown' = "None" /\ prov' = FALSE
  /\ UNCHANGED <<mode, inflight, shownSeq, shownQuery>>

\* A live backend returns exactly the requested record; a stateless mock (Prism)
\* returns some record, not necessarily the one asked for.
Result(q) == IF Backend = "Live" THEN {q} ELSE Records

\* Response for the CURRENT keystroke -> render it, stamped with provenance.
RespondFresh(l) ==
  /\ l \in inflight /\ l.s = seq
  /\ \E r \in Result(l.q):
        shown' = r /\ shownQuery' = l.q /\ shownSeq' = l.s /\ prov' = TRUE
  /\ inflight' = inflight \ {l}
  /\ UNCHANGED <<mode, seq>>

\* Response superseded by a newer keystroke -> dropped, never rendered.
\* (This split IS the proof that no stale response reaches the panel.)
RespondStale(l) ==
  /\ l \in inflight /\ l.s # seq
  /\ inflight' = inflight \ {l}
  /\ UNCHANGED <<mode, seq, shown, shownSeq, shownQuery, prov>>

\* CSA opens the highlighted record.
OpenRec ==
  /\ mode = "Lookup" /\ shown \in Records
  /\ mode' = "Record"
  /\ UNCHANGED <<seq, inflight, shown, shownSeq, shownQuery, prov>>

\* Esc from a lookup returns to the command list.
Back ==
  /\ mode = "Lookup"
  /\ mode' = "Command" /\ shown' = "Commands" /\ prov' = TRUE /\ shownSeq' = seq
  /\ UNCHANGED <<seq, inflight, shownQuery>>

\* Esc / navigate returns to the closed (idle) state.
Close ==
  /\ mode \in {"Command", "Record"}
  /\ mode' = "Closed" /\ shown' = "None" /\ prov' = FALSE
  /\ UNCHANGED <<seq, inflight, shownSeq, shownQuery>>

Next ==
  \/ Open \/ Activate \/ Back \/ Close \/ OpenRec
  \/ \E q \in Records : Type(q) \/ TypeNoCred(q)
  \/ \E l \in inflight : RespondFresh(l) \/ RespondStale(l)

\* Strong fairness on the escape/close transitions gives the liveness result
\* even against a CSA who keeps re-entering lookups.
Fairness == SF_vars(Back) /\ SF_vars(Close)
Spec == Init /\ [][Next]_vars /\ Fairness

(*-------------------------------- INVARIANTS ----------------------------*)

\* INSTRUMENTATION (spec §Instrumentation, fixture F5): any non-empty panel
\* carries a governance tuple. "Never bare data."
Inv_Provenance == (shown \in (Records \cup {"Commands"})) => prov

\* CONTRACT (fixture F4): no lookup is ever issued without a credential present.
Inv_Credential == (inflight # {}) => Bearer

\* DEBOUNCE SAFETY: the rendered result's token never exceeds the live token.
Inv_MonotoneSeq == shownSeq <= seq

\* CORE PROMISE: an opened record is the one the CSA searched for.
\*   THEOREM under Backend = "Live"; REFUTED under "Stateless" (the F3 finding).
Inv_JumpCorrect == (mode = "Record") => (shown = shownQuery)

(*-------------------------------- LIVENESS ------------------------------*)

\* From any open state, the overlay can always return to idle (Esc always works).
Live_Returnable == (mode # "Closed") ~> (mode = "Closed")

=============================================================================
