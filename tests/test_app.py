
import pytest
from app import create_app, db


@pytest.fixture
def client():
    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SQLALCHEMY_TRACK_MODIFICATIONS": False,
        "SECRET_KEY": "test-secret-key"
    })

    with app.app_context():
        db.create_all()

    with app.test_client() as client:
        yield client

    with app.app_context():
        db.drop_all()
        db.session.remove()


def test_home_page(client):
    response = client.get("/")
    assert response.status_code == 200


def test_get_transactions(client):
    response = client.get("/api/transactions")
    assert response.status_code == 200
    assert response.get_json() == []
