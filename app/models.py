from app import db


class Transaction(db.Model):

    __tablename__ = "transactions"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    title = db.Column(
        db.String(100),
        nullable=False
    )

    amount = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    type = db.Column(
        db.String(20),
        nullable=False
    )

    category = db.Column(
        db.String(50),
        nullable=False
    )

    date = db.Column(
        db.String(20),
        nullable=False
    )

    def to_dict(self):

        return {
            "id": self.id,
            "title": self.title,
            "amount": float(self.amount),
            "type": self.type,
            "category": self.category,
            "date": self.date
        }
