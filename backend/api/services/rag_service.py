
import os

from groq import Groq

from .vector_store import search_chunks


def answer_question(question: str) -> dict:
    """Retrieve relevant PDF chunks and generate an answer."""

    if not question.strip():
        raise ValueError("Question cannot be empty.")

    results = search_chunks(question, top_k=3)

    if not results:
        return {
            "question": question,
            "answer": "I don't have enough information in the provided documents.",
            "sources": [],
        }

    context = "\n\n".join(
        item["text"] for item in results
    )

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured.")

    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": (
                    "Answer using only the provided PDF context. "
                    "If the answer is missing, say you don't have "
                    "enough information. Do not guess."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"PDF context:\n{context}\n\n"
                    f"Question: {question}"
                ),
            },
        ],
    )

    answer = response.choices[0].message.content

    sources = [
        {
            "document_title": item["metadata"]["document_title"],
            "chunk_index": item["metadata"]["chunk_index"],
            "distance": item["distance"],
        }
        for item in results
    ]

    return {
        "question": question,
        "answer": answer,
        "sources": sources,
    }
