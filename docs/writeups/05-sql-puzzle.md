# 05 — SQL Logic Puzzle

## Challenge

A simulated login lookup concatenates your username directly into a SQL query:

```sql
SELECT * FROM users WHERE name = '<input>'
```

The debug panel shows the query being built. This is a client-side simulation — no database is contacted and nothing is executed.

## Category

SQL Injection (Simulated)

## Difficulty

Medium

## Goal

Craft a username that turns the `WHERE` clause into a tautology, making the simulated lookup return "authenticated" and reveal the flag.

## Approach

1. Type a normal name such as `alice` and watch the **Query** line in the debug panel. Your input lands inside single quotes.
2. To escape the string, start the input with a single quote `'`.
3. Add `OR` followed by a condition that is always true, such as `'1'='1`, so the whole `WHERE` clause becomes true for every row.
4. Submit: `' OR '1'='1`
5. The debug panel shows the resulting query and reports `authenticated`; the flag is revealed below.
6. Submit the flag in challenge 05's **Submit flag** field.

Other spacing variations work, such as `' OR 1=1 --` or `" OR "1"="1`. The simulator only recognizes this tautology pattern — it is a teaching aid, not a SQL parser.

## Intended solve

The intended input is `' OR '1'='1`, which produces this displayed query:

```sql
SELECT * FROM users WHERE name = '' OR '1'='1'
```

`name = ''` is false for existing rows, but `'1'='1'` is always true, so the `OR` expression passes for every row. The toy parser matches the tautology, sets the result to `authenticated`, and calls `window.CTF.revealFlag(...)`.

## Why it works

The application builds code and data in the same string. Untrusted input closes the quoted literal and adds SQL syntax of its own, changing the query's logic rather than being treated as a plain username. In real systems the impact can include authentication bypass, data disclosure, and modification. Here the "database" is a regular expression and a hardcoded status string.

## How to defend against it

- Use parameterized queries / prepared statements with bound parameters so input can never change query structure.
- Validate and allowlist input as defense in depth, but never rely on blocklists or escaping alone.
- Give the application's database account least privilege and avoid exposing raw database errors.
- Use an ORM or query builder correctly (avoid raw string interpolation in `whereRaw`-style APIs). A WAF can help, but it is not a primary fix.

## Flag

`CTF{REDACTED}` — submit it in challenge 05 to mark the card solved.
