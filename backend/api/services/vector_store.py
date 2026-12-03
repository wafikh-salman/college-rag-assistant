import chromadb
from django.conf import settings
from sentence_transformers import SentenceTransformer

from .chunking import chunk_text


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
COLLECTION_NAME = "college_policy_chunks"

_embedding_model = None
_chroma_client = None
_collection = None


def get_embedding_model():
    """Load the embedding model once per process."""
    global _embedding_model

    if _embedding_model is None:
        _embedding_model = SentenceTransformer(MODEL_NAME)

    return _embedding_model


def get_collection():
    """Return the persistent ChromaDB collection."""
    global _chroma_client, _collection

    if _collection is None:
        database_path = settings.BASE_DIR / "chroma_db"

        _chroma_client = chromadb.PersistentClient(
            path=str(database_path)
        )

        _collection = _chroma_client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    return _collection


def index_document(
    document_id: int,
    title: str,
    text: str,
) -> int:
    """Chunk a document, generate embeddings, and store them."""

    chunks = chunk_text(text)

    if not chunks:
        raise ValueError("Cannot index an empty document.")

    model = get_embedding_model()

    embeddings = model.encode(
        chunks,
        convert_to_numpy=True,
        normalize_embeddings=True,
    ).tolist()

    ids = [
        f"doc-{document_id}-chunk-{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "document_id": document_id,
            "document_title": title,
            "chunk_index": i,
        }
        for i in range(len(chunks))
    ]

    collection = get_collection()

    existing = collection.get(
        where={"document_id": document_id},
        include=["metadatas"],
    )

    current_ids = set(ids)

    stale_ids = [
        existing_id
        for existing_id in existing["ids"]
        if existing_id not in current_ids
    ]

    if stale_ids:
        collection.delete(ids=stale_ids)

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )

    return len(chunks)


def search_chunks(query: str, top_k: int = 5) -> list[dict]:
    """Retrieve the most relevant chunks for a question."""

    if not query.strip():
        return []

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    collection = get_collection()
    total_chunks = collection.count()

    if total_chunks == 0:
        return []

    model = get_embedding_model()

    query_embedding = model.encode(
        query,
        convert_to_numpy=True,
        normalize_embeddings=True,
    ).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, total_chunks),
        include=["documents", "metadatas", "distances"],
    )

    matches = []

    for i, chunk_id in enumerate(results["ids"][0]):
        matches.append({
            "id": chunk_id,
            "text": results["documents"][0][i],
            "metadata": results["metadatas"][0][i],
            "distance": results["distances"][0][i],
        })

    return matches

def clear_index() -> int:
    """Delete all indexed chunks from the ChromaDB collection."""

    collection = get_collection()
    result = collection.get(include=[])

    ids = result["ids"]

    if ids:
        collection.delete(ids=ids)

    return len(ids)
