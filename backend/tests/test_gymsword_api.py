"""GymSword backend API tests — auth, products, categories, cart, wishlist, orders, notifications."""
import uuid
import pytest


# ---------- Health / Products listing ----------
class TestProducts:
    def test_list_products_returns_seeded(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert len(items) == 9, f"Expected 9 seeded products, got {len(items)}"
        # Required fields
        p = items[0]
        for k in ("id", "name", "category", "price", "images", "sizes", "colors"):
            assert k in p, f"Missing field {k} in product"

    def test_filter_by_category_joggers(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"category": "joggers"})
        assert r.status_code == 200
        items = r.json()
        assert len(items) == 3
        assert all(p["category"] == "joggers" for p in items)

    def test_filter_by_category_leggings(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"category": "leggings"})
        assert r.status_code == 200
        assert all(p["category"] == "leggings" for p in r.json())

    def test_filter_by_tag_new(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"tag": "new"})
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        assert all(p.get("is_new") is True for p in items)

    def test_filter_by_tag_trending(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"tag": "trending"})
        assert r.status_code == 200
        assert all(p.get("is_trending") is True for p in r.json())

    def test_search_obsidian(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"search": "Obsidian"})
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        assert any("obsidian" in p["name"].lower() for p in items)

    def test_sort_price_asc(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"sort": "price_asc"})
        assert r.status_code == 200
        prices = [p["price"] for p in r.json()]
        assert prices == sorted(prices)

    def test_sort_price_desc(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products", params={"sort": "price_desc"})
        assert r.status_code == 200
        prices = [p["price"] for p in r.json()]
        assert prices == sorted(prices, reverse=True)

    def test_get_product_by_id(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products")
        pid = r.json()[0]["id"]
        r2 = api_client.get(f"{base_url}/api/products/{pid}")
        assert r2.status_code == 200
        assert r2.json()["id"] == pid

    def test_get_product_invalid_id_404(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/products/nonexistent-id-xyz")
        assert r.status_code == 404


# ---------- Categories ----------
class TestCategories:
    def test_list_categories(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/categories")
        assert r.status_code == 200
        cats = r.json()
        assert len(cats) == 3
        keys = {c["key"] for c in cats}
        assert keys == {"joggers", "leggings", "tshirts"}


# ---------- Auth ----------
class TestAuth:
    def test_register_new_user(self, api_client, base_url):
        email = f"TEST_reg_{uuid.uuid4().hex[:8]}@gymsword-test.com"
        r = api_client.post(
            f"{base_url}/api/auth/register",
            json={"email": email, "password": "Testpass123", "name": "TEST Reg"},
        )
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data
        assert data["user"]["email"] == email.lower()
        assert data["user"]["name"] == "TEST Reg"

    def test_register_duplicate_email_400(self, api_client, base_url, fresh_user):
        r = api_client.post(
            f"{base_url}/api/auth/register",
            json={"email": fresh_user["email"], "password": "anotherpw", "name": "Dup"},
        )
        assert r.status_code == 400

    def test_login_success(self, api_client, base_url, fresh_user):
        r = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": fresh_user["email"], "password": fresh_user["password"]},
        )
        assert r.status_code == 200
        assert "access_token" in r.json()

    def test_login_invalid_password_401(self, api_client, base_url, fresh_user):
        r = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": fresh_user["email"], "password": "wrongpassword"},
        )
        assert r.status_code == 401

    def test_login_nonexistent_email_401(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/login",
            json={"email": "nobody-here@nowhere-example.com", "password": "whatever"},
        )
        assert r.status_code == 401

    def test_me_with_token(self, api_client, base_url, fresh_user):
        r = api_client.get(f"{base_url}/api/auth/me", headers=fresh_user["headers"])
        assert r.status_code == 200
        assert r.json()["email"] == fresh_user["email"].lower()

    def test_me_without_token_401(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/auth/me")
        assert r.status_code == 401

    def test_me_invalid_token_401(self, api_client, base_url):
        r = api_client.get(
            f"{base_url}/api/auth/me",
            headers={"Authorization": "Bearer invalid.token.here"},
        )
        assert r.status_code == 401

    def test_forgot_password_generic(self, api_client, base_url):
        r = api_client.post(
            f"{base_url}/api/auth/forgot-password",
            json={"email": "anyone@gymsword-test.com"},
        )
        assert r.status_code == 200
        assert "if that email exists" in r.json()["message"].lower()


# ---------- Cart ----------
class TestCart:
    def test_get_cart_requires_auth(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/cart")
        assert r.status_code == 401

    def test_get_empty_cart(self, api_client, base_url, fresh_user):
        r = api_client.get(f"{base_url}/api/cart", headers=fresh_user["headers"])
        assert r.status_code == 200
        assert r.json()["items"] == []

    def test_update_cart_then_get(self, api_client, base_url, fresh_user):
        # Get a real product id
        prod = api_client.get(f"{base_url}/api/products").json()[0]
        payload = {
            "items": [
                {"product_id": prod["id"], "quantity": 2, "size": prod["sizes"][0], "color": prod["colors"][0]}
            ]
        }
        r = api_client.post(f"{base_url}/api/cart", json=payload, headers=fresh_user["headers"])
        assert r.status_code == 200
        # Verify persistence
        r2 = api_client.get(f"{base_url}/api/cart", headers=fresh_user["headers"])
        assert r2.status_code == 200
        items = r2.json()["items"]
        assert len(items) == 1
        assert items[0]["product_id"] == prod["id"]
        assert items[0]["quantity"] == 2


# ---------- Wishlist ----------
class TestWishlist:
    def test_get_wishlist_requires_auth(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/wishlist")
        assert r.status_code == 401

    def test_update_and_get_wishlist(self, api_client, base_url, fresh_user):
        prods = api_client.get(f"{base_url}/api/products").json()
        ids = [p["id"] for p in prods[:2]]
        r = api_client.post(
            f"{base_url}/api/wishlist", json={"product_ids": ids}, headers=fresh_user["headers"]
        )
        assert r.status_code == 200
        r2 = api_client.get(f"{base_url}/api/wishlist", headers=fresh_user["headers"])
        assert r2.status_code == 200
        assert r2.json()["product_ids"] == ids


# ---------- Orders ----------
class TestOrders:
    @pytest.fixture
    def order_address(self):
        return {
            "full_name": "TEST User",
            "phone": "9999999999",
            "line1": "1 Test St",
            "line2": "",
            "city": "Mumbai",
            "state": "MH",
            "pincode": "400001",
            "country": "India",
        }

    def test_create_order_with_coupon_and_free_shipping(self, api_client, base_url, fresh_user, order_address):
        # Pick the most expensive product to ensure subtotal > 2000 (free shipping)
        prods = sorted(api_client.get(f"{base_url}/api/products").json(), key=lambda p: -p["price"])
        p = prods[0]
        payload = {
            "items": [
                {"product_id": p["id"], "quantity": 1, "size": p["sizes"][0], "color": p["colors"][0]}
            ],
            "address": order_address,
            "payment_method": "cod",
            "coupon": "SWORD10",
        }
        r = api_client.post(f"{base_url}/api/orders", json=payload, headers=fresh_user["headers"])
        assert r.status_code == 200, r.text
        order = r.json()
        assert order["subtotal"] == p["price"]
        assert order["discount"] == round(p["price"] * 0.10, 2)
        assert order["shipping"] == 0.0, "Free shipping should apply above ₹2000"
        expected_total = round(p["price"] - order["discount"] + 0.0, 2)
        assert order["total"] == expected_total
        # Tracking timeline
        assert isinstance(order["tracking"], list) and len(order["tracking"]) == 5
        assert order["tracking"][0]["step"] == "Order Placed"
        assert order["tracking"][0]["done"] is True
        # Cart cleared
        cart = api_client.get(f"{base_url}/api/cart", headers=fresh_user["headers"]).json()
        assert cart["items"] == []
        return order

    def test_create_order_low_subtotal_charges_shipping(self, api_client, base_url, fresh_user, order_address):
        # Low-priced product (< 2000): tshirts ~1699/1899
        prods = api_client.get(f"{base_url}/api/products").json()
        cheap = sorted(prods, key=lambda p: p["price"])[0]
        assert cheap["price"] <= 2000
        payload = {
            "items": [
                {"product_id": cheap["id"], "quantity": 1, "size": cheap["sizes"][0], "color": cheap["colors"][0]}
            ],
            "address": order_address,
            "payment_method": "cod",
            "coupon": None,
        }
        r = api_client.post(f"{base_url}/api/orders", json=payload, headers=fresh_user["headers"])
        assert r.status_code == 200
        order = r.json()
        assert order["shipping"] == 99.0
        assert order["discount"] == 0.0
        assert order["total"] == round(cheap["price"] + 99.0, 2)

    def test_list_orders(self, api_client, base_url, fresh_user, order_address):
        # Create one
        prods = api_client.get(f"{base_url}/api/products").json()
        p = prods[0]
        api_client.post(
            f"{base_url}/api/orders",
            json={
                "items": [{"product_id": p["id"], "quantity": 1, "size": p["sizes"][0], "color": p["colors"][0]}],
                "address": order_address,
                "payment_method": "cod",
            },
            headers=fresh_user["headers"],
        )
        r = api_client.get(f"{base_url}/api/orders", headers=fresh_user["headers"])
        assert r.status_code == 200
        orders = r.json()
        assert isinstance(orders, list) and len(orders) >= 1

    def test_get_order_by_id(self, api_client, base_url, fresh_user, order_address):
        prods = api_client.get(f"{base_url}/api/products").json()
        p = prods[0]
        created = api_client.post(
            f"{base_url}/api/orders",
            json={
                "items": [{"product_id": p["id"], "quantity": 1, "size": p["sizes"][0], "color": p["colors"][0]}],
                "address": order_address,
                "payment_method": "cod",
            },
            headers=fresh_user["headers"],
        ).json()
        oid = created["id"]
        r = api_client.get(f"{base_url}/api/orders/{oid}", headers=fresh_user["headers"])
        assert r.status_code == 200
        assert r.json()["id"] == oid

    def test_get_order_invalid_id_404(self, api_client, base_url, fresh_user):
        r = api_client.get(f"{base_url}/api/orders/nonexistent-xyz", headers=fresh_user["headers"])
        assert r.status_code == 404

    def test_orders_require_auth(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/orders")
        assert r.status_code == 401


# ---------- Notifications ----------
class TestNotifications:
    def test_notifications_list(self, api_client, base_url):
        r = api_client.get(f"{base_url}/api/notifications")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) == 3
        for n in data:
            for k in ("id", "title", "body", "time", "type"):
                assert k in n
