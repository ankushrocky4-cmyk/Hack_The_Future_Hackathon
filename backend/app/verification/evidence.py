
from dataclasses import dataclass


@dataclass(frozen=True)
class EvidenceMatch:

    quote: str
    start_offset: int
    end_offset: int
    context: str


def utf16_length(value: str) -> int:

    return len(value.encode("utf-16-le")) // 2


def find_all_occurrences(
    source: str,
    quote: str,
) -> list[int]:

    if not quote:
        return []

    positions = []
    offset = 0

    while True:

        index = source.find(quote, offset)

        if index == -1:
            break

        positions.append(index)
        offset = index + 1

    return positions


def get_source_context(
    source: str,
    start: int,
    end: int,
) -> str:

    boundaries = ".!?;\n"

    left = start

    while left > 0:

        if source[left - 1] in boundaries:
            break

        left -= 1

    right = end

    while right < len(source):

        if source[right] in boundaries:
            right += 1
            break

        right += 1

    return source[left:right].strip()


def locate_evidence(
    source: str,
    quote: str,
) -> EvidenceMatch | None:

    if not quote.strip():
        return None

    positions = find_all_occurrences(
        source,
        quote,
    )

    # Abstain if the quotation is absent or ambiguous.
    if len(positions) != 1:
        return None

    start = positions[0]
    end = start + len(quote)

    return EvidenceMatch(
        quote=source[start:end],
        start_offset=utf16_length(source[:start]),
        end_offset=utf16_length(source[:end]),
        context=get_source_context(
            source,
            start,
            end,
        ),
    )
