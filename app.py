from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import hashlib
import os
import jwt
import datetime

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY', 'dev-secret-key')

# MongoDB Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)
db = client["auth_db"]
users_col = db["users"]

# Ensure unique indexes
users_col.create_index("username", unique=True)
users_col.create_index("email", unique=True)

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not username or not email or not password:
        return jsonify({'error': 'Tous les champs sont requis'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Mot de passe trop court (min 6 caractères)'}), 400

    try:
        user_data = {
            'username': username,
            'email': email,
            'password': hash_password(password),
            'created_at': datetime.datetime.utcnow()
        }
        result = users_col.insert_one(user_data)
        user_id = str(result.inserted_id)

        token = jwt.encode({
            'user_id': user_id,
            'username': username,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')

        return jsonify({'message': 'Compte créé avec succès', 'token': token, 'username': username}), 201
    except Exception as e:
        if "duplicate key error" in str(e).lower():
            if "username" in str(e).lower():
                return jsonify({'error': "Ce nom d'utilisateur est déjà pris"}), 409
            return jsonify({'error': 'Cet email est déjà utilisé'}), 409
        return jsonify({'error': 'Une erreur est survenue lors de l\'inscription'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email et mot de passe requis'}), 400

    user = users_col.find_one({'email': email, 'password': hash_password(password)})

    if not user:
        return jsonify({'error': 'Email ou mot de passe incorrect'}), 401

    token = jwt.encode({
        'user_id': str(user['_id']),
        'username': user['username'],
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, app.config['SECRET_KEY'], algorithm='HS256')

    return jsonify({'message': 'Connexion réussie', 'token': token, 'username': user['username']}), 200

@app.route('/api/guest', methods=['POST'])
def guest():
    token = jwt.encode({
        'user_id': None,
        'username': 'Invité',
        'role': 'guest',
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    }, app.config['SECRET_KEY'], algorithm='HS256')

    return jsonify({'message': 'Connexion en tant qu\'invité', 'token': token, 'username': 'Invité', 'role': 'guest'}), 200

@app.route('/api/me', methods=['GET'])
def me():
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.replace('Bearer ', '')

    if not token:
        return jsonify({'error': 'Token manquant'}), 401

    try:
        payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        return jsonify({'username': payload['username'], 'role': payload.get('role', 'user')}), 200
    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Session expirée'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Token invalide'}), 401

if __name__ == '__main__':
    app.run(debug=True, port=5000)
