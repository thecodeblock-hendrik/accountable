"""Business rules shared by the routes and the seed."""

STAGES = ["new", "qualified", "proposal", "negotiation", "won", "lost"]
OPEN_STAGES = STAGES[:4]
STAGE_PROBABILITY = {
    "new": 10,
    "qualified": 25,
    "proposal": 50,
    "negotiation": 75,
    "won": 100,
    "lost": 0,
}


def plural(count: int, word: str) -> str:
    """'1 deal', '3 deals', '2 activities'."""
    if count == 1:
        return f"{count} {word}"
    return f"{count} {word[:-1]}ies" if word.endswith("y") else f"{count} {word}s"


def expected_revenue_cents(value_cents: int, probability: int) -> int:
    """R8: value times probability, rounded half up to the cent."""
    return (value_cents * probability + 50) // 100


def is_late(stage: str, close_date, today) -> bool:
    """R8: open and past its close date."""
    return stage in OPEN_STAGES and close_date < today

STAGE_LABEL = {s: s.title() for s in STAGES}
