from django.contrib.auth.hashers import make_password, check_password

def hash_password(raw):
    return make_password(raw)

def verify_password(raw, hashed):
    return check_password(raw, hashed)