from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import jwt
import bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ.get("JWT_SECRET", "gymsword-super-secret-key-change-me")
JWT_ALG = "HS256"
JWT_EXPIRE_MIN = 60 * 24 * 7  # 7 days

app = FastAPI(title="GymSword API")
api = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)
logger = logging.getLogger("gymsword")


# ---------- Models ----------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=64)
    name: str = Field(min_length=1, max_length=80)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class ForgotPwIn(BaseModel):
    email: EmailStr


class UserOut(BaseModel):
    id: str
    email: str
    name: str


class Variant(BaseModel):
    sizes: List[str]
    colors: List[str]


class Product(BaseModel):
    id: str
    name: str
    category: str
    price: float
    original_price: Optional[float] = None
    description: str
    images: List[str]
    sizes: List[str]
    colors: List[str]
    rating: float = 4.7
    reviews_count: int = 0
    is_new: bool = False
    is_trending: bool = False
    is_bestseller: bool = False
    is_limited: bool = False
    tag: Optional[str] = None


class CartItem(BaseModel):
    product_id: str
    quantity: int = 1
    size: str
    color: str


class CartUpdate(BaseModel):
    items: List[CartItem]


class WishlistUpdate(BaseModel):
    product_ids: List[str]


class Address(BaseModel):
    full_name: str
    phone: str
    line1: str
    line2: Optional[str] = ""
    city: str
    state: str
    pincode: str
    country: str = "India"


class OrderCreate(BaseModel):
    items: List[CartItem]
    address: Address
    payment_method: str  # 'cod' | 'razorpay'
    coupon: Optional[str] = None


# ---------- Helpers ----------
def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_pw(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_token(uid: str) -> str:
    payload = {
        "sub": uid,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MIN),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    if not creds:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALG])
        uid = payload.get("sub")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = await db.users.find_one({"id": uid}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def user_public(u: dict) -> dict:
    return {"id": u["id"], "email": u["email"], "name": u["name"]}


# ---------- Auth Routes ----------
@api.post("/auth/register", response_model=TokenOut)
async def register(data: RegisterIn):
    email = data.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    uid = str(uuid.uuid4())
    doc = {
        "id": uid,
        "email": email,
        "name": data.name,
        "password_hash": hash_pw(data.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    token = create_token(uid)
    return TokenOut(access_token=token, user=user_public(doc))


@api.post("/auth/login", response_model=TokenOut)
async def login(data: LoginIn):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user or not verify_pw(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user["id"])
    return TokenOut(access_token=token, user=user_public(user))


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user_public(user)


@api.post("/auth/forgot-password")
async def forgot_password(data: ForgotPwIn):
    # Generic response (no enumeration)
    return {"message": "If that email exists, reset instructions have been sent."}


# ---------- Products ----------
@api.get("/products", response_model=List[Product])
async def list_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    sort: Optional[str] = None,  # price_asc, price_desc, newest, rating
    tag: Optional[str] = None,  # new, trending, bestseller, limited
    limit: int = 50,
):
    q = {}
    if category and category != "all":
        q["category"] = category
    if search:
        q["name"] = {"$regex": search, "$options": "i"}
    if tag == "new":
        q["is_new"] = True
    elif tag == "trending":
        q["is_trending"] = True
    elif tag == "bestseller":
        q["is_bestseller"] = True
    elif tag == "limited":
        q["is_limited"] = True

    cursor = db.products.find(q, {"_id": 0}).limit(limit)
    items = await cursor.to_list(limit)

    if sort == "price_asc":
        items.sort(key=lambda x: x["price"])
    elif sort == "price_desc":
        items.sort(key=lambda x: -x["price"])
    elif sort == "rating":
        items.sort(key=lambda x: -x.get("rating", 0))
    return items


@api.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p


@api.get("/categories")
async def list_categories():
    return [
        {"key": "joggers", "name": "Joggers", "image": "https://images.unsplash.com/photo-1584863495140-a320b13a11a8?w=800"},
        {"key": "leggings", "name": "Leggings", "image": "https://images.unsplash.com/photo-1776152615755-8fc00c81a4ee?w=800"},
        {"key": "tshirts", "name": "Oversized T-shirts", "image": "https://images.unsplash.com/photo-1627225925683-1da7021732ea?w=800"},
    ]


# ---------- Cart ----------
@api.get("/cart")
async def get_cart(user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not cart:
        return {"user_id": user["id"], "items": []}
    return cart


@api.post("/cart")
async def update_cart(payload: CartUpdate, user: dict = Depends(get_current_user)):
    doc = {"user_id": user["id"], "items": [i.dict() for i in payload.items]}
    await db.carts.update_one({"user_id": user["id"]}, {"$set": doc}, upsert=True)
    return doc


# ---------- Wishlist ----------
@api.get("/wishlist")
async def get_wishlist(user: dict = Depends(get_current_user)):
    w = await db.wishlists.find_one({"user_id": user["id"]}, {"_id": 0})
    if not w:
        return {"user_id": user["id"], "product_ids": []}
    return w


@api.post("/wishlist")
async def update_wishlist(payload: WishlistUpdate, user: dict = Depends(get_current_user)):
    doc = {"user_id": user["id"], "product_ids": payload.product_ids}
    await db.wishlists.update_one({"user_id": user["id"]}, {"$set": doc}, upsert=True)
    return doc


# ---------- Orders ----------
@api.post("/orders")
async def create_order(payload: OrderCreate, user: dict = Depends(get_current_user)):
    # Calculate totals
    subtotal = 0.0
    items_with_meta = []
    for it in payload.items:
        p = await db.products.find_one({"id": it.product_id}, {"_id": 0})
        if not p:
            continue
        line_total = p["price"] * it.quantity
        subtotal += line_total
        items_with_meta.append({
            **it.dict(),
            "name": p["name"],
            "price": p["price"],
            "image": p["images"][0] if p.get("images") else "",
            "line_total": line_total,
        })

    discount = 0.0
    if payload.coupon and payload.coupon.upper() == "SWORD10":
        discount = round(subtotal * 0.10, 2)
    shipping = 0.0 if subtotal > 2000 else 99.0
    total = round(subtotal - discount + shipping, 2)

    order = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "items": items_with_meta,
        "address": payload.address.dict(),
        "payment_method": payload.payment_method,
        "coupon": payload.coupon,
        "subtotal": round(subtotal, 2),
        "discount": discount,
        "shipping": shipping,
        "total": total,
        "status": "confirmed",
        "tracking": [
            {"step": "Order Placed", "done": True, "at": datetime.now(timezone.utc).isoformat()},
            {"step": "Packed", "done": False, "at": None},
            {"step": "Shipped", "done": False, "at": None},
            {"step": "Out for Delivery", "done": False, "at": None},
            {"step": "Delivered", "done": False, "at": None},
        ],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.orders.insert_one(order)
    # Clear cart after order
    await db.carts.update_one({"user_id": user["id"]}, {"$set": {"items": []}}, upsert=True)
    # Strip _id for response
    order.pop("_id", None)
    return order


@api.get("/orders")
async def list_orders(user: dict = Depends(get_current_user)):
    cursor = db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(100)


@api.get("/orders/{order_id}")
async def get_order(order_id: str, user: dict = Depends(get_current_user)):
    o = await db.orders.find_one({"id": order_id, "user_id": user["id"]}, {"_id": 0})
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o


# ---------- Notifications (static demo) ----------
@api.get("/notifications")
async def notifications():
    return [
        {"id": "n1", "title": "New Drop: Obsidian Joggers", "body": "Limited edition available now", "time": "2h ago", "type": "drop"},
        {"id": "n2", "title": "10% OFF — Code SWORD10", "body": "On all premium activewear this week", "time": "1d ago", "type": "offer"},
        {"id": "n3", "title": "Order Shipped", "body": "Your GymSword order is on the way", "time": "3d ago", "type": "order"},
    ]


# ---------- Seed ----------
async def seed_products():
    count = await db.products.count_documents({})
    if count > 0:
        return
    sample = [
        # Joggers
        {
            "name": "Obsidian Tech Joggers",
            "category": "joggers",
            "price": 2999, "original_price": 3999,
            "description": "Premium 4-way stretch tech joggers in obsidian black. Tapered fit, hidden zip pockets, soft-touch waistband.",
            "images": [
                "https://images.unsplash.com/photo-1609377375724-8fadc82cd50e?w=900",
                "https://images.unsplash.com/photo-1584863495140-a320b13a11a8?w=900",
            ],
            "sizes": ["S", "M", "L", "XL"], "colors": ["Black", "Charcoal"],
            "rating": 4.8, "reviews_count": 142,
            "is_new": True, "is_trending": True, "tag": "NEW",
        },
        {
            "name": "Midnight Sculpt Joggers",
            "category": "joggers",
            "price": 2599,
            "description": "Sculpting silhouette, cotton-blend French terry. Engineered for studio and street.",
            "images": [
                "https://images.unsplash.com/photo-1584863495140-a320b13a11a8?w=900",
                "https://images.unsplash.com/photo-1609377375724-8fadc82cd50e?w=900",
            ],
            "sizes": ["S", "M", "L", "XL"], "colors": ["Black", "Stone"],
            "rating": 4.6, "reviews_count": 89, "is_bestseller": True, "tag": "BESTSELLER",
        },
        {
            "name": "Gold Edition Joggers",
            "category": "joggers",
            "price": 4499, "original_price": 5499,
            "description": "Limited edition gold piping. Numbered drop of 500.",
            "images": [
                "https://images.unsplash.com/photo-1604263710021-2ac5cd439907?w=900",
                "https://images.unsplash.com/photo-1609377375724-8fadc82cd50e?w=900",
            ],
            "sizes": ["S", "M", "L"], "colors": ["Black"],
            "rating": 4.9, "reviews_count": 37, "is_limited": True, "tag": "LIMITED",
        },
        # Leggings
        {
            "name": "Sculpt High-Rise Leggings",
            "category": "leggings",
            "price": 2299,
            "description": "Buttery soft 7/8 leggings with seamless waistband. Squat-proof guarantee.",
            "images": [
                "https://images.unsplash.com/photo-1584863495140-a320b13a11a8?w=900",
                "https://images.unsplash.com/photo-1776152615755-8fc00c81a4ee?w=900",
            ],
            "sizes": ["XS", "S", "M", "L"], "colors": ["Black", "Smoke"],
            "rating": 4.9, "reviews_count": 218, "is_trending": True, "is_bestseller": True, "tag": "TRENDING",
        },
        {
            "name": "Onyx Performance Leggings",
            "category": "leggings",
            "price": 2799, "original_price": 3499,
            "description": "Compression performance fabric with side pockets. Run, lift, recover.",
            "images": [
                "https://images.unsplash.com/photo-1776152615755-8fc00c81a4ee?w=900",
                "https://images.unsplash.com/photo-1584863495140-a320b13a11a8?w=900",
            ],
            "sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Black"],
            "rating": 4.7, "reviews_count": 110, "is_new": True, "tag": "NEW",
        },
        {
            "name": "Ivory Studio Leggings",
            "category": "leggings",
            "price": 2499,
            "description": "Studio-ready in muted ivory. High-rise sculpt with feather-light feel.",
            "images": [
                "https://images.unsplash.com/photo-1776152615222-919857a3e6b1?w=900",
                "https://images.unsplash.com/photo-1776152615755-8fc00c81a4ee?w=900",
            ],
            "sizes": ["XS", "S", "M", "L"], "colors": ["Ivory", "Sand"],
            "rating": 4.5, "reviews_count": 64,
        },
        # T-shirts
        {
            "name": "Heavyweight Oversized Tee",
            "category": "tshirts",
            "price": 1899,
            "description": "260 GSM heavyweight cotton. Drop shoulder, boxy fit. Designed to outlast trends.",
            "images": [
                "https://images.unsplash.com/photo-1627225925683-1da7021732ea?w=900",
                "https://images.pexels.com/photos/9558567/pexels-photo-9558567.jpeg?w=900",
            ],
            "sizes": ["S", "M", "L", "XL", "XXL"], "colors": ["Black", "Charcoal"],
            "rating": 4.8, "reviews_count": 312, "is_bestseller": True, "is_trending": True, "tag": "BESTSELLER",
        },
        {
            "name": "Off-White Box Tee",
            "category": "tshirts",
            "price": 1699,
            "description": "Premium off-white box-cut tee. Pre-washed for soft hand-feel.",
            "images": [
                "https://images.unsplash.com/photo-1627225793904-a2f900a6e4cf?w=900",
                "https://images.unsplash.com/photo-1627225925683-1da7021732ea?w=900",
            ],
            "sizes": ["S", "M", "L", "XL"], "colors": ["Off White", "Sand"],
            "rating": 4.6, "reviews_count": 156, "is_new": True, "tag": "NEW",
        },
        {
            "name": "Gold Sword Edition Tee",
            "category": "tshirts",
            "price": 2299, "original_price": 2799,
            "description": "Limited edition gold-embroidered emblem. Hand-finished detailing.",
            "images": [
                "https://images.unsplash.com/photo-1627225925683-1da7021732ea?w=900",
                "https://images.unsplash.com/photo-1604263710021-2ac5cd439907?w=900",
            ],
            "sizes": ["S", "M", "L", "XL"], "colors": ["Black"],
            "rating": 4.9, "reviews_count": 48, "is_limited": True, "tag": "LIMITED",
        },
    ]
    for s in sample:
        s["id"] = str(uuid.uuid4())
        s.setdefault("is_new", False)
        s.setdefault("is_trending", False)
        s.setdefault("is_bestseller", False)
        s.setdefault("is_limited", False)
    await db.products.insert_many(sample)
    logger.info(f"Seeded {len(sample)} products")


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)
    await db.orders.create_index("id", unique=True)
    await seed_products()


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
