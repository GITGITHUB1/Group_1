from mongoengine import Document, StringField, EmailField, ReferenceField, DateTimeField
from datetime import datetime

class User(Document):
    name = StringField(required=True)
    email = EmailField(required=True, unique=True)
    password = StringField(required=True)
    confirmpassword = StringField(required=True)
    country = StringField(required=True)
    city = StringField(required=True)
    address = StringField(required=True)

    meta = {'collection': 'users'}

class Token(Document):
    user = ReferenceField(User, required=True)
    token = StringField(required=True)

    meta = {'collection': 'tokens'}

class Message(Document):
    user = ReferenceField(User, required=True)
    name = StringField(required=True)
    message = StringField(required=True)
    date = DateTimeField(default=datetime.utcnow)

    meta = {'collection': 'messages'}