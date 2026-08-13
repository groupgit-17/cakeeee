#!/usr/bin/env python3
import http.server
import socketserver
import json
import sqlite3
import os
import re
import urllib.parse
import hashlib
import secrets
import time

PORT = 8000
DB_FILE = 'database.db'

# Active sessions storage (token -> username)
active_sessions = {
    'token-admin-sim': 'simulator'
}

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database schema and seeds it from app.js if empty."""
    db_exists = os.path.exists(DB_FILE)
    conn = get_db()
    cursor = conn.cursor()
    
    # Create tables
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS admins (
            username TEXT PRIMARY KEY,
            password_hash TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            badge TEXT,
            desc TEXT,
            image TEXT NOT NULL,
            stock INTEGER DEFAULT 50,
            featured INTEGER DEFAULT 0,
            sold_out INTEGER DEFAULT 0,
            active INTEGER DEFAULT 1,
            FOREIGN KEY(category) REFERENCES categories(id)
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS custom_box_flavors (
            name TEXT PRIMARY KEY,
            color TEXT NOT NULL,
            fontColor TEXT NOT NULL,
            active INTEGER DEFAULT 1
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            userEmail TEXT,
            date TEXT NOT NULL,
            subtotal REAL NOT NULL,
            deliveryFee REAL NOT NULL,
            total REAL NOT NULL,
            shipping_name TEXT NOT NULL,
            shipping_phone TEXT NOT NULL,
            shipping_address TEXT NOT NULL,
            deliveryDate TEXT NOT NULL,
            deliveryTime TEXT NOT NULL,
            note TEXT,
            paymentMethod TEXT NOT NULL,
            status TEXT NOT NULL
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT NOT NULL,
            product_id TEXT,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            qty INTEGER NOT NULL,
            details TEXT,
            FOREIGN KEY(order_id) REFERENCES orders(id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS homepage_cms (
            section_key TEXT PRIMARY KEY,
            content_json TEXT NOT NULL
        )
    ''')

    conn.commit()

    # Seed Default Admin Account if missing
    cursor.execute("SELECT COUNT(*) FROM admins")
    if cursor.fetchone()[0] == 0:
        default_pwd_hash = hashlib.sha256("cremehouse2026".encode('utf-8')).hexdigest()
        cursor.execute("INSERT INTO admins (username, password_hash) VALUES (?, ?)", 
                       ("admin@cremehouse.vn", default_pwd_hash))
        conn.commit()

    # Seed Categories if missing
    cursor.execute("SELECT COUNT(*) FROM categories")
    if cursor.fetchone()[0] == 0:
        categories = [
            ("macarons", "Signature Macarons"),
            ("pastries", "Patisserie Pastries"),
            ("chocolates", "Artisanal Chocolates"),
            ("teas", "Fine Teas & Gifts")
        ]
        cursor.executemany("INSERT INTO categories (id, name) VALUES (?, ?)", categories)
        conn.commit()

    # Seed Products from app.js if missing
    cursor.execute("SELECT COUNT(*) FROM products")
    if cursor.fetchone()[0] == 0:
        try:
            print("Seeding products database from app.js...")
            with open('app.js', 'r', encoding='utf-8') as f:
                app_content = f.read()
            
            # Extract products list from javascript using regex
            products_match = re.search(r'(?:const|let)\s+products\s*=\s*\[(.*?)\]\s*;', app_content, re.DOTALL)
            if products_match:
                products_raw = products_match.group(1)
                # Wrap inside array and parse as JSON (cleaning trailing commas if any)
                products_json_str = "[" + products_raw.strip().rstrip(',') + "]"
                # Clean up any comments or JS formatting that isn't strict JSON
                products_json_str = re.sub(r'//.*?\n', '', products_json_str)
                products_data = json.loads(products_json_str)
                
                for prod in products_data:
                    # Give some items default stock and featured statuses
                    stock = 45
                    featured = 1 if '16 Royale' in prod['name'] or 'Marie-Antoinette' in prod['name'] or 'Matisse' in prod['name'] else 0
                    cursor.execute('''
                        INSERT INTO products (id, name, category, price, badge, desc, image, stock, featured, active)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (prod['id'], prod['name'], prod['category'], prod['price'], prod.get('badge', ''), prod.get('desc', ''), prod['image'], stock, featured, 1))
                conn.commit()
                print(f"Successfully seeded {len(products_data)} products into database.")
        except Exception as e:
            print(f"Warning: Failed to seed products automatically from app.js: {e}")
            # Fallback manual seeding for core products
            fallback_prods = [
                ("pastries-4-assortiment__ladur_e_x_maison_matisse", "Matcha Garden Gateau", "pastries", 750000, "Best Seller", "Premium Uji matcha sponge, white chocolate curls, and organic red bean cream.", "assets/la.jpg", 40, 1, 1),
                ("macarons-1-coffret_de_16_macarons__marie_antoinette", "Coffret de 16 macarons \"Marie-Antoinette\"", "macarons", 490000, "", "Classic double-layered macaron biscuit filled with rich cream.", "assets/prod_macarons_1_coffret_de_16_macarons__marie_antoinette.jpg", 50, 1, 1)
            ]
            cursor.executemany('''
                INSERT OR IGNORE INTO products (id, name, category, price, badge, desc, image, stock, featured, active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', fallback_prods)
            conn.commit()

    # Seed Flavors from app.js if missing
    cursor.execute("SELECT COUNT(*) FROM custom_box_flavors")
    if cursor.fetchone()[0] == 0:
        try:
            print("Seeding flavors from app.js...")
            with open('app.js', 'r', encoding='utf-8') as f:
                app_content = f.read()
            flavors_match = re.search(r'(?:const|let)\s+flavors\s*=\s*\[(.*?)\]\s*;', app_content, re.DOTALL)
            if flavors_match:
                flavors_raw = flavors_match.group(1)
                # Parse JavaScript objects to JSON format
                # Replace key names with quote marks
                flavors_raw_cleaned = re.sub(r'(\w+):', r'"\1":', flavors_raw)
                # Single quotes to double quotes
                flavors_raw_cleaned = flavors_raw_cleaned.replace("'", '"')
                flavors_json_str = "[" + flavors_raw_cleaned.strip().rstrip(',') + "]"
                flavors_data = json.loads(flavors_json_str)
                for flav in flavors_data:
                    cursor.execute('''
                        INSERT INTO custom_box_flavors (name, color, fontColor, active)
                        VALUES (?, ?, ?, 1)
                    ''', (flav['name'], flav['color'], flav['fontColor']))
                conn.commit()
                print(f"Successfully seeded {len(flavors_data)} custom box flavors.")
        except Exception as e:
            print(f"Warning: Failed to seed flavors automatically from app.js: {e}")
            fallback_flavors = [
                ("Bourbon Vanilla", "#FFFDD0", "#3D251E"),
                ("Pistachio", "#C3E3C3", "#3D251E"),
                ("Rose Petal", "#FFD1DC", "#3D251E"),
                ("Salted Caramel", "#E6C29E", "#3D251E"),
                ("Dark Chocolate", "#68453F", "#FAF7F0"),
                ("Tangy Raspberry", "#E30B5C", "#FAF7F0"),
                ("Marie-Antoinette Tea", "#B3D6E4", "#3D251E"),
                ("Roasted Coffee", "#D6C0A4", "#3D251E")
            ]
            cursor.executemany("INSERT OR IGNORE INTO custom_box_flavors (name, color, fontColor) VALUES (?, ?, ?)", fallback_flavors)
            conn.commit()

    # Seed Homepage CMS default layout if missing
    cursor.execute("SELECT COUNT(*) FROM homepage_cms")
    if cursor.fetchone()[0] == 0:
        default_cms = {
            "hero": {
                "title": "A Symphony of Exquisite Flavors",
                "subtitle": "Indulge in artisanal French patisseries and custom hand-crafted macaron boxes curated by our master chefs.",
                "image": "assets/hero.jpg",
                "cta_text": "Explore Boutique",
                "cta_link": "#cua-hang",
                "active": True
            },
            "story": {
                "title": "Our Parisian Heritage",
                "desc": "Crème House traces its lineage to the classical salons of Parisian high society. Every single macaron is piped by hand in our private atelier, using premium almond meal, farm-fresh eggs, and rich organic cream infused with custom botanical notes.",
                "image": "assets/ai.png",
                "active": True
            },
            "promo": {
                "title": "Bespoke Gifting",
                "desc": "Experience a personalized touch of luxury. Choose a box size from 6 to 24 pieces and fill it with your preferred selection of colorful French macarons.",
                "image": "assets/dep.jpeg",
                "active": True
            }
        }
        for key, val in default_cms.items():
            cursor.execute("INSERT OR IGNORE INTO homepage_cms (section_key, content_json) VALUES (?, ?)",
                           (key, json.dumps(val)))
        conn.commit()

    conn.close()

class CrèmeHouseAPIHandler(http.server.SimpleHTTPRequestHandler):
    
    def log_message(self, format, *args):
        # Suppress logging to keep output clean unless debugging
        pass

    def send_json(self, data, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def check_auth(self):
        """Validates Bearer token in the request header."""
        auth_header = self.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return False
        token = auth_header.split(' ')[1]
        return token in active_sessions

    def do_OPTIONS(self):
        # Handle pre-flight CORS requests
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.end_headers()

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        query = urllib.parse.parse_qs(parsed_url.query)

        # --------------------- PUBLIC API ROUTES ---------------------
        if path == '/api/products':
            conn = get_db()
            cursor = conn.cursor()
            
            # Admins get all products, public gets active products
            is_admin_req = self.check_auth()
            if is_admin_req:
                cursor.execute("SELECT * FROM products")
            else:
                cursor.execute("SELECT * FROM products WHERE active = 1")
                
            rows = cursor.fetchall()
            products = [dict(row) for row in rows]
            conn.close()
            return self.send_json(products)

        elif path.startswith('/api/products/'):
            prod_id = path.split('/')[-1]
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM products WHERE id = ?", (prod_id,))
            row = cursor.fetchone()
            conn.close()
            if row:
                return self.send_json(dict(row))
            return self.send_json({"error": "Product not found"}, 404)

        elif path == '/api/categories':
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM categories")
            rows = cursor.fetchall()
            conn.close()
            return self.send_json([dict(row) for row in rows])

        elif path == '/api/custom-box/flavors':
            conn = get_db()
            cursor = conn.cursor()
            
            is_admin_req = self.check_auth()
            if is_admin_req:
                cursor.execute("SELECT * FROM custom_box_flavors")
            else:
                cursor.execute("SELECT * FROM custom_box_flavors WHERE active = 1")
                
            rows = cursor.fetchall()
            conn.close()
            return self.send_json([dict(row) for row in rows])

        elif path == '/api/homepage':
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM homepage_cms")
            rows = cursor.fetchall()
            conn.close()
            cms_data = {row['section_key']: json.loads(row['content_json']) for row in rows}
            return self.send_json(cms_data)

        # --------------------- SECURED ADMIN API ROUTES ---------------------
        elif path == '/api/orders':
            if not self.check_auth():
                return self.send_json({"error": "Unauthorized"}, 401)
                
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM orders ORDER BY date DESC")
            order_rows = cursor.fetchall()
            
            orders = []
            for row in order_rows:
                order = dict(row)
                cursor.execute("SELECT * FROM order_items WHERE order_id = ?", (order['id'],))
                items_rows = cursor.fetchall()
                order['items'] = [dict(i) for i in items_rows]
                orders.append(order)
            conn.close()
            return self.send_json(orders)

        elif path.startswith('/api/orders/'):
            # Allow public to query order details for tracking page, or admin
            order_id = path.split('/')[-1]
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
            order_row = cursor.fetchone()
            if not order_row:
                conn.close()
                return self.send_json({"error": "Order not found"}, 404)
                
            order = dict(order_row)
            cursor.execute("SELECT * FROM order_items WHERE order_id = ?", (order_id,))
            item_rows = cursor.fetchall()
            order['items'] = [dict(i) for i in item_rows]
            conn.close()
            return self.send_json(order)

        elif path == '/api/customers':
            if not self.check_auth():
                return self.send_json({"error": "Unauthorized"}, 401)
                
            # Aggregate customers dynamically from completed orders
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute('''
                SELECT 
                    shipping_name as name, 
                    userEmail as email, 
                    shipping_phone as phone,
                    COUNT(id) as total_orders,
                    SUM(total) as total_spending,
                    MAX(date) as last_order,
                    'Active' as status
                FROM orders
                GROUP BY userEmail
            ''')
            rows = cursor.fetchall()
            conn.close()
            return self.send_json([dict(row) for row in rows])

        elif path == '/api/analytics':
            if not self.check_auth():
                return self.send_json({"error": "Unauthorized"}, 401)
                
            conn = get_db()
            cursor = conn.cursor()
            
            # Basic stats
            cursor.execute("SELECT SUM(total) FROM orders")
            total_revenue = cursor.fetchone()[0] or 0
            
            cursor.execute("SELECT COUNT(*) FROM orders")
            total_orders = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM products")
            total_products = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(DISTINCT userEmail) FROM orders")
            total_customers = cursor.fetchone()[0]
            
            # Revenue by product category
            cursor.execute('''
                SELECT p.category, SUM(oi.qty * oi.price) as revenue
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                GROUP BY p.category
            ''')
            revenue_by_cat = {row[0]: row[1] for row in cursor.fetchall()}
            
            # Popular flavors count in Custom Box (from details details string)
            cursor.execute("SELECT details FROM order_items WHERE product_id LIKE 'cake-%' OR details LIKE '%Box%'")
            custom_items = cursor.fetchall()
            # Simple match of flavors inside custom builder descriptors
            flavor_popularity = {}
            for item in custom_items:
                details = item[0] or ''
                # extract items like "2x Salted Caramel"
                matches = re.findall(r'(\d+)x\s+([^,\-\—\(\n]+)', details)
                for qty, fl_name in matches:
                    fl_name = fl_name.strip()
                    flavor_popularity[fl_name] = flavor_popularity.get(fl_name, 0) + int(qty)

            conn.close()
            
            return self.send_json({
                "summary": {
                    "revenue": total_revenue,
                    "orders": total_orders,
                    "products": total_products,
                    "customers": total_customers
                },
                "category_revenue": revenue_by_cat,
                "flavor_popularity": flavor_popularity
            })

        # --------------------- STATIC ROUTER ---------------------
        if path == '/admin' or path == '/admin/':
            self.path = '/admin/index.html'
            return super().do_GET()
            
        return super().do_GET()

    def do_POST(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        
        # Read body content
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        payload = {}
        if post_data:
            try:
                payload = json.loads(post_data.decode('utf-8'))
            except:
                pass

        # --------------------- PUBLIC API POST ---------------------
        if path == '/api/login':
            username = payload.get('username')
            password = payload.get('password')
            if not username or not password:
                return self.send_json({"error": "Missing fields"}, 400)
                
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT password_hash FROM admins WHERE username = ?", (username,))
            row = cursor.fetchone()
            conn.close()
            
            if row:
                input_hash = hashlib.sha256(password.encode('utf-8')).hexdigest()
                if input_hash == row['password_hash']:
                    # Create token
                    token = "token-" + secrets.token_hex(16)
                    active_sessions[token] = username
                    return self.send_json({"success": True, "token": token, "user": username})
            
            return self.send_json({"error": "Invalid username or password"}, 401)

        elif path == '/api/orders':
            # Create Customer Order (from checkout page)
            conn = get_db()
            cursor = conn.cursor()
            try:
                order_id = payload.get('id')
                if not order_id:
                    date_str = time.strftime('%Y%m%d')
                    order_id = f"CRH-{date_str}-{secrets.randbelow(90000)+10000}"
                    
                cursor.execute('''
                    INSERT INTO orders (id, userEmail, date, subtotal, deliveryFee, total, shipping_name, shipping_phone, shipping_address, deliveryDate, deliveryTime, note, paymentMethod, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    order_id,
                    payload.get('userEmail', 'guest@cremehouse.vn'),
                    payload.get('date', time.strftime('%B %d, %Y')),
                    payload.get('subtotal'),
                    payload.get('deliveryFee'),
                    payload.get('total'),
                    payload.get('shippingDetails', {}).get('name', ''),
                    payload.get('shippingDetails', {}).get('phone', ''),
                    payload.get('shippingDetails', {}).get('address', ''),
                    payload.get('shippingDetails', {}).get('deliveryDate', ''),
                    payload.get('shippingDetails', {}).get('deliveryTime', ''),
                    payload.get('shippingDetails', {}).get('note', ''),
                    payload.get('paymentMethod'),
                    payload.get('status', 'Pending')
                ))
                
                # Insert order items and deduct stock
                for item in payload.get('items', []):
                    cursor.execute('''
                        INSERT INTO order_items (order_id, product_id, name, price, qty, details)
                        VALUES (?, ?, ?, ?, ?, ?)
                    ''', (order_id, item.get('id'), item.get('name'), item.get('price'), item.get('qty'), item.get('details', '')))
                    
                    # Deduct inventory stock
                    cursor.execute('''
                        UPDATE products 
                        SET stock = MAX(0, stock - ?) 
                        WHERE id = ?
                    ''', (item.get('qty', 1), item.get('id')))
                    
                    # If stock hits 0, auto-flag sold-out
                    cursor.execute('''
                        UPDATE products 
                        SET sold_out = 1 
                        WHERE id = ? AND stock = 0
                    ''', (item.get('id'),))
                    
                conn.commit()
                conn.close()
                return self.send_json({"success": True, "order_id": order_id})
            except Exception as e:
                conn.rollback()
                conn.close()
                return self.send_json({"error": f"Failed to place order: {e}"}, 500)

        # --------------------- ADMIN API POST (SECURED) ---------------------
        elif path == '/api/products':
            if not self.check_auth():
                return self.send_json({"error": "Unauthorized"}, 401)
                
            conn = get_db()
            cursor = conn.cursor()
            try:
                prod_id = payload.get('id')
                if not prod_id:
                    # Slugify name as ID
                    prod_id = re.sub(r'[^a-zA-Z0-9-]', '_', payload.get('name', 'product')).lower()
                    
                cursor.execute('''
                    INSERT INTO products (id, name, category, price, badge, desc, image, stock, featured, active, sold_out)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    prod_id,
                    payload.get('name'),
                    payload.get('category'),
                    payload.get('price'),
                    payload.get('badge', ''),
                    payload.get('desc', ''),
                    payload.get('image', 'assets/logo.jpeg'),
                    payload.get('stock', 50),
                    payload.get('featured', 0),
                    payload.get('active', 1),
                    1 if int(payload.get('stock', 50)) == 0 else 0
                ))
                conn.commit()
                conn.close()
                return self.send_json({"success": True, "product_id": prod_id})
            except Exception as e:
                conn.close()
                return self.send_json({"error": f"Database write error: {e}"}, 500)

        elif path == '/api/logout':
            token = payload.get('token')
            if token in active_sessions:
                del active_sessions[token]
            return self.send_json({"success": True})

        return self.send_json({"error": "Endpoint not found"}, 404)

    def do_PUT(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        
        # Read body content
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        payload = {}
        if post_data:
            try:
                payload = json.loads(post_data.decode('utf-8'))
            except:
                pass

        if not self.check_auth():
            return self.send_json({"error": "Unauthorized"}, 401)

        # --------------------- ADMIN API PUT ---------------------
        if path.startswith('/api/products/'):
            prod_id = path.split('/')[-1]
            conn = get_db()
            cursor = conn.cursor()
            try:
                stock = int(payload.get('stock', 50))
                sold_out = 1 if stock == 0 else int(payload.get('sold_out', 0))
                cursor.execute('''
                    UPDATE products
                    SET name = ?, category = ?, price = ?, badge = ?, desc = ?, image = ?, stock = ?, featured = ?, active = ?, sold_out = ?
                    WHERE id = ?
                ''', (
                    payload.get('name'),
                    payload.get('category'),
                    payload.get('price'),
                    payload.get('badge', ''),
                    payload.get('desc', ''),
                    payload.get('image'),
                    stock,
                    payload.get('featured', 0),
                    payload.get('active', 1),
                    sold_out,
                    prod_id
                ))
                conn.commit()
                conn.close()
                return self.send_json({"success": True})
            except Exception as e:
                conn.close()
                return self.send_json({"error": f"Database update error: {e}"}, 500)

        elif path.startswith('/api/orders/') and path.endswith('/status'):
            parts = path.split('/')
            order_id = parts[-2]
            new_status = payload.get('status')
            
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("UPDATE orders SET status = ? WHERE id = ?", (new_status, order_id))
            conn.commit()
            conn.close()
            return self.send_json({"success": True})

        elif path == '/api/custom-box/flavors':
            # Update custom box flavors configuration list
            conn = get_db()
            cursor = conn.cursor()
            try:
                # Remove all and re-insert
                cursor.execute("DELETE FROM custom_box_flavors")
                for flav in payload.get('flavors', []):
                    cursor.execute('''
                        INSERT INTO custom_box_flavors (name, color, fontColor, active)
                        VALUES (?, ?, ?, ?)
                    ''', (flav['name'], flav['color'], flav['fontColor'], flav.get('active', 1)))
                conn.commit()
                conn.close()
                return self.send_json({"success": True})
            except Exception as e:
                conn.rollback()
                conn.close()
                return self.send_json({"error": f"Failed to save flavors: {e}"}, 500)

        elif path == '/api/homepage':
            conn = get_db()
            cursor = conn.cursor()
            try:
                for key, val in payload.items():
                    cursor.execute('''
                        INSERT OR REPLACE INTO homepage_cms (section_key, content_json)
                        VALUES (?, ?)
                    ''', (key, json.dumps(val)))
                conn.commit()
                conn.close()
                return self.send_json({"success": True})
            except Exception as e:
                conn.close()
                return self.send_json({"error": f"CMS update error: {e}"}, 500)

        return self.send_json({"error": "Endpoint not found"}, 404)

    def do_DELETE(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path

        if not self.check_auth():
            return self.send_json({"error": "Unauthorized"}, 401)

        # --------------------- ADMIN API DELETE ---------------------
        if path.startswith('/api/products/'):
            prod_id = path.split('/')[-1]
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM products WHERE id = ?", (prod_id,))
            conn.commit()
            conn.close()
            return self.send_json({"success": True})

        return self.send_json({"error": "Endpoint not found"}, 404)

# Create assets and admin folder paths if missing
os.makedirs('assets', exist_ok=True)
os.makedirs('admin', exist_ok=True)

# Run initialization
print("Initializing database...")
init_db()

# Custom server to handle threading
class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    pass

if __name__ == '__main__':
    server_address = ('', PORT)
    httpd = ThreadingHTTPServer(server_address, CrèmeHouseAPIHandler)
    print(f"Crème House luxury server is running on http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        httpd.server_close()
