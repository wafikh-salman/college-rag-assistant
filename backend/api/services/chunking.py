import re


def chunk_text(
    text: str,
    chunk_size: int = 800,
    overlap: int = 120,
) -> list[str]:
    
    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError(
            "overlap must be between 0 and chunk_size - 1"
        )

    text = " ".join(text.split())

    if not text:
        return []

    chunks = []
    start = 0
    step = chunk_size - overlap

    while start < len(text):
        end = min(start + chunk_size, len(text))

        if end < len(text):
            window = text[start:end]

            sentence_ends = list(
                re.finditer(r"[.!?](?=\s|$)", window)
            )

            suitable_ends = [
                match for match in sentence_ends
                if match.end() >= chunk_size // 2
            ]

            if suitable_ends:
                end = start + suitable_ends[-1].end()
            else:
                space = text.rfind(
                    " ",
                    start + chunk_size // 2,
                    end,
                )

                if space > start:
                    end = space

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        next_start = max(start + 1, end - overlap)

        while (
            next_start < end
            and not text[next_start - 1].isspace()
        ):
            next_start += 1

        start = next_start

    return chunks