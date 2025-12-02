from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.http import JsonResponse
import json

from .models import User, Message, Token
from .utils import hash_password, verify_password
from .jwt_utils import create_jwt

def require_auth(request):
    """
    Helper used by protected routes. If the user is not authenticated,
    returns a 401 JsonResponse. Otherwise returns None.
    """
    if getattr(request, "user_obj", None) is None:
        return JsonResponse({"error": "Unauthorised User"}, status=401)
    return None




@method_decorator(csrf_exempt, name="dispatch")
class RegisterView(View):
    """
    POST /register
    Body JSON:
    {
        "name": "...",
        "email": "...",
        "password": "...",
        "confirmpassword": "...",
        "country": "...",
        "city": "...",
        "address": "..."
    }
    """

    def post(self, request):
        try:
            data = json.loads(request.body.decode("utf-8"))
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON body"}, status=400)

        required = [
            "name",
            "email",
            "password",
            "confirmpassword",
            "country",
            "city",
            "address",
        ]
        if not all(data.get(f) for f in required):
            return JsonResponse({"error": "Please fill all details"}, status=400)

        if data["password"] != data["confirmpassword"]:
            return JsonResponse({"error": "Passwords do not match"}, status=400)

        # check if user already exists
        if User.objects(email=data["email"]).first():
            return JsonResponse({"error": "User already exists"}, status=422)

        user = User(
            name=data["name"],
            email=data["email"],
            password=hash_password(data["password"]),
            confirmpassword=hash_password(data["confirmpassword"]),
            country=data["country"],
            city=data["city"],
            address=data["address"],
        )
        user.save()

        return JsonResponse(
            {"message": "User registered successfully"}, status=201
        )


@method_decorator(csrf_exempt, name="dispatch")
class LoginView(View):
    """
    POST /login
    Body JSON:
    {
        "email": "...",
        "password": "..."
    }
    """

    def post(self, request):
        try:
            data = json.loads(request.body.decode("utf-8"))
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON body"}, status=400)

        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return JsonResponse(
                {"error": "Please fill all the credentials"}, status=400
            )

        user = User.objects(email=email).first()
        if not user or not verify_password(password, user.password):
            return JsonResponse({"message": "Invalid Credentials"}, status=404)

        # create JWT + store token document
        token = create_jwt(user.id)
        Token(user=user, token=token).save()

        resp = JsonResponse(
            {"message": "Successfully Logged In", "token": token}, status=200
        )
        resp.set_cookie(
            "tokenize",
            token,
            httponly=True,
            samesite="None",
            secure=True,   
        )
        return resp



def about_view(request):
    """
    GET /about   (protected)
    Returns basic user profile info for the logged-in user
    + all of their messages.
    """
    err = require_auth(request)
    if err:
        return err

    u = request.user_obj

    # all messages by this user
    user_messages = Message.objects(user=u)
    msgs = [
        {
            "name": m.name,
            "message": m.message,
            "date": m.date.isoformat() if m.date else None,
        }
        for m in user_messages
    ]

    return JsonResponse(
        {
            "name": u.name,
            "email": u.email,
            "country": u.country,
            "city": u.city,
            "address": u.address,
            "messages": msgs,   # important for About.js (userData.messages)
        },
        status=200,
    )




@csrf_exempt
def quote_view(request):
    """
    POST /quote   (protected)
    Body JSON:
    {
        "name": "...",
        "message": "..."
    }
    Adds a message for the logged-in user and returns updated list.
    """
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed"}, status=405)

    err = require_auth(request)
    if err:
        return err

    try:
        data = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON body"}, status=400)

    name = data.get("name")
    message_text = data.get("message")

    if not name or not message_text:
        return JsonResponse({"error": "Fill all the details"}, status=400)

    # Save the new message
    Message(user=request.user_obj, name=name, message=message_text).save()

    # Return updated messages list for this user (for About.js theme state)
    user_messages = Message.objects(user=request.user_obj)
    msgs = [
        {
            "name": m.name,
            "message": m.message,
            "date": m.date.isoformat() if m.date else None,
        }
        for m in user_messages
    ]

    return JsonResponse(msgs, safe=False, status=201)


def getposts_view(request):
    """
    GET /getposts   (public – like your old Node backend)
    Returns all users with their messages.
    """
    users = User.objects()
    result = []

    for u in users:
        # all messages that belong to this user
        user_messages = Message.objects(user=u)
        msgs = []
        for m in user_messages:
            msgs.append(
                {
                    "name": m.name,
                    "message": m.message,
                    "date": m.date.isoformat() if m.date else None,
                }
            )

        result.append(
            {
                "name": u.name,
                "email": u.email,
                "country": u.country,
                "city": u.city,
                "address": u.address,
                "messages": msgs,
            }
        )

    return JsonResponse(result, safe=False, status=200)


@csrf_exempt
def logout_view(request):
    """
    POST /logout
    Deletes the current token from DB and clears the cookie.
    """
    token = request.COOKIES.get("tokenize")
    if token:
        Token.objects(token=token).delete()

    resp = JsonResponse({"message": "User LoggedOut"}, status=200)
    resp.delete_cookie("tokenize")
    return resp