from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import CollegeDocumentSerializer
from ..models import User, CollegeDocument
from .permissions import IsPrincipalRole, _institution_queryset, _same_institution, _is_mentor_for_college


class DocumentListView(APIView):
	"""
	GET /api/college/documents/
	  Returns all active documents for the authenticated principal.

	GET /api/college/documents/<college_user_id>/
	  Admin / Committee: view documents for a specific college user.
	"""
	permission_classes = [IsAuthenticated]

	def get(self, request, college_user_id=None):
		if college_user_id is not None:
			# Access control checks
			if request.user.role == User.Role.PRINCIPAL and college_user_id != request.user.id:
				raise PermissionDenied('You can only view your own documents.')
			elif request.user.role == User.Role.MENTOR:
				try:
					target_user = User.objects.get(id=college_user_id)
					college = getattr(target_user, 'college', None)
					if not college or not _is_mentor_for_college(request.user, college):
						raise PermissionDenied('You are not assigned to review this college.')
				except User.DoesNotExist:
					raise PermissionDenied('Target user not found.')
			elif request.user.role != User.Role.ADMIN:
				raise PermissionDenied('Access denied.')

			documents = CollegeDocument.objects.filter(
				college_user_id=college_user_id,
				is_active=True,
			)
		else:
			documents = _institution_queryset(CollegeDocument, request.user).filter(is_active=True)

		serializer = CollegeDocumentSerializer(documents, many=True)
		return success_response('Documents retrieved successfully.', serializer.data)


class DocumentSaveView(APIView):
	"""
	POST /api/college/documents/

	Saves Cloudinary document metadata after a successful direct browser upload.
	If a document of the same type already exists for this user it is soft-deleted
	before the new record is created (replace flow).

	Expected body:
	  document_type        : str  (one of CollegeDocument.DocumentType values)
	  original_name        : str  (filename)
	  cloudinary_url       : str  (secure_url from Cloudinary response)
	  cloudinary_public_id : str  (public_id from Cloudinary response)
	  file_size            : int  (bytes)
	  file_format          : str  (e.g. 'pdf')
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		doc_type = request.data.get('document_type')

		# Soft-delete any existing active doc of the same type (replace)
		if doc_type:
			_institution_queryset(CollegeDocument, request.user).filter(
				document_type=doc_type,
				is_active=True,
			).update(is_active=False)

		serializer = CollegeDocumentSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)

		return success_response(
			'Document saved successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class DocumentDeleteView(APIView):
	"""
	DELETE /api/college/documents/<pk>/

	Soft-deletes the document record (is_active = False).
	Only the owning principal may delete; only while application is not submitted.
	Note: physical deletion from Cloudinary requires an API secret and is deferred.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def delete(self, request, pk):
		try:
			doc = CollegeDocument.objects.get(pk=pk, is_active=True)
		except CollegeDocument.DoesNotExist:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(doc.college_user, request.user):
			raise PermissionDenied('You can only delete documents for your own institution.')

		doc.is_active = False
		doc.save(update_fields=['is_active'])

		return success_response('Document deleted successfully.')
