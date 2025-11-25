from django.utils.deprecation import MiddlewareMixin
from .models import Token
from .jwt_utils import decode_jwt
import jwt

class JWTAuthMiddleware(MiddlewareMixin):
    def process_request(self, request):
        token = request.COOKIES.get("tokenize")
        request.user_obj = None

        if not token:
            return

        try:
            payload = decode_jwt(token)
            user_id = payload.get("user_id")
            if not user_id:
                return

            token_doc = Token.objects(token=token).first()
            if not token_doc:
                return

            request.user_obj = token_doc.user
        except jwt.ExpiredSignatureError:
            return
        except jwt.InvalidTokenError:
            return