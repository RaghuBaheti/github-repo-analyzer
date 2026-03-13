from flask import Flask, render_template, request, jsonify, redirect, url_for, session
import sqlite3
import requests

app = Flask(__name__)
app.secret_key = "secret123"


def get_db():
    conn = sqlite3.connect("users.db")
    conn.row_factory = sqlite3.Row
    return conn


# create users table
def init_db():
    conn = get_db()
    conn.execute(
        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT)"
    )
    conn.commit()
    conn.close()


init_db()


@app.route("/")
def login_page():
    return render_template("login.html")


@app.route("/dashboard")
def dashboard():
    if "user" not in session:
        return redirect(url_for("login_page"))
    return render_template("index.html")


# SIGN UP
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    username = data["username"]
    password = data["password"]

    conn = get_db()

    try:
        conn.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            (username, password),
        )
        conn.commit()
        return jsonify({"message": "User created"})
    except:
        return jsonify({"error": "Username already exists"})


# SIGN IN
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    username = data["username"]
    password = data["password"]

    conn = get_db()

    user = conn.execute(
        "SELECT * FROM users WHERE username=? AND password=?",
        (username, password),
    ).fetchone()

    if user:
        session["user"] = username
        return jsonify({"success": True})
    else:
        return jsonify({"success": False})


# LOGOUT
@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect(url_for("login_page"))


# GITHUB ANALYZER
@app.route("/analyze", methods=["POST"])
def analyze_repo():
    data = request.json
    repo_url = data["repo_url"]

    parts = repo_url.split("/")
    owner = parts[-2]
    repo = parts[-1]

    api_url = f"https://api.github.com/repos/{owner}/{repo}"
    response = requests.get(api_url).json()

    result = {
        "name": response["name"],
        "stars": response["stargazers_count"],
        "forks": response["forks_count"],
        "issues": response["open_issues_count"],
    }

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)