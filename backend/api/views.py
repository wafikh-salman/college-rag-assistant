import logging

from rest_framework import generics
from rest_framework.parsers import FormParser, MultiPartParser
from .services.vector_store import index_document
from .models import Document
from .serializers import DocumentSerializer
from .services.pdf_processor import extract_text_from_pdf
from .services.vector_store import index_document
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .services.rag_service import answer_question
logger = logging.getLogger(__name__)


class DocumentListCreateView(generics.ListCreateAPIView):
    queryset = Document.objects.order_by("-created_at")
    serializer_class = DocumentSerializer
    parser_classes = [MultiPartParser, FormParser]

    def perform_create(self, serializer):
        document = serializer.save()

        try:
            extracted_text = extract_text_from_pdf(
                document.file.path
            )

            document.extracted_text = extracted_text
            document.save(update_fields=["extracted_text"])

            index_document(
                document_id=document.id,
                title=document.title,
                text=extracted_text,
            )

            document.status = "processed"
            document.save(update_fields=["status"])

        except Exception:
            logger.exception(
                "Document processing failed for document %s",
                document.pk,
            )

            document.status = "failed"
            document.save(update_fields=["status"])
            
        

class AskQuestionView(APIView):
    def post(self, request):
        question = request.data.get("question", "")

        if not isinstance(question, str) or not question.strip():
            return Response(
                {"error": "A non-empty question is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = answer_question(question)
            return Response(result, status=status.HTTP_200_OK)

        except Exception:
            logger.exception("Question answering failed")
            return Response(
                {"error": "Unable to answer the question right now."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
