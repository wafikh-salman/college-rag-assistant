import pymupdf


def extract_text_from_pdf(file_path: str) -> str:
    """Extract selectable text from a PDF file."""

    text_parts = []

    with pymupdf.open(file_path) as pdf:
        for page in pdf:
            page_text = page.get_text("text").strip()

            if page_text:
                text_parts.append(page_text)

    extracted_text = "\n\n".join(text_parts).strip()

    if not extracted_text:
        raise ValueError(
            "No extractable text found in the PDF. "
            "The document may require OCR."
        )

    return extracted_text