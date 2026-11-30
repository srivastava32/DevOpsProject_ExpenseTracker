from flask import Blueprint, request, jsonify, render_template
from app import db
from app.models import Transaction

main = Blueprint("main", __name__)


# Home page
@main.route("/")
def home():
    return render_template("index.html")


# Get all transactions
@main.route("/api/transactions", methods=["GET"])
def get_transactions():

    transactions = Transaction.query.order_by(
        Transaction.id.desc()
    ).all()

    return jsonify([t.to_dict() for t in transactions])


# Add a new transaction
@main.route("/api/transactions", methods=["POST"])
def add_transaction():

    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    transaction_type = data.get("type")
    date = data.get("date")

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    if not title or not category or not date:
        return jsonify({"error": "All fields are required"}), 400

    if amount <= 0:
        return jsonify({"error": "Amount must be positive"}), 400

    if transaction_type not in ["income", "expense"]:
        return jsonify({"error": "Invalid transaction type"}), 400

    transaction = Transaction(
        title=title,
        amount=amount,
        type=transaction_type,
        category=category,
        date=date
    )

    try:
        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            "message": "Transaction added successfully",
            "transaction": transaction.to_dict()
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Database error"}), 500


# Delete a transaction
@main.route(
    "/api/transactions/<int:transaction_id>",
    methods=["DELETE"]
)
def delete_transaction(transaction_id):

    transaction = db.session.get(
        Transaction, transaction_id
    )

    if transaction is None:
        return jsonify({"error": "Transaction not found"}), 404

    try:
        db.session.delete(transaction)
        db.session.commit()

        return jsonify({
            "message": "Transaction deleted successfully"
        })

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Database error"}), 500
