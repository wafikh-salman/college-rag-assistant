from rest_framework import serializers
from . models import Document

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id','title','file','status','created_at']
        read_only_fields = ['id','status','created_at']
        
    def validate_file(self,value):
        if not value.name.lower().endswith(".pdf"):
            raise serializers.ValidationError(
                "Only PDF files are allowed."
            )
            
        if value.size > 20 * 1024 * 1024:
            raise serializers.ValidationError(
                "PDF size must not exceed 20 MB."
            )
        
        return value