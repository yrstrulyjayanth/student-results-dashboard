import tornado.ioloop
import tornado.web
import tornado.httpserver
import json
import mysql.connector
from mysql.connector import Error
from datetime import datetime

# --- Database Configuration ---
# Update these details with your MySQL credentials
DB_CONFIG = {
    'host': 'localhost',
    'database': 'student_dashboard',
    'user': 'root',                 # This is usually 'root' by default
    'password': 'Jayanth1489'   # <--- REPLACE THIS WITH YOUR ACTUAL PASSWORD
}

# --- Database Connection ---
def create_db_connection():
    """Creates and returns a connection to the MySQL database."""
    connection = None
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        print("MySQL Database connection successful")
    except Error as e:
        print(f"The error '{e}' occurred")
    return connection

# --- Custom JSON Encoder ---
def json_serial(obj):
    """JSON serializer for objects not serializable by default json code"""
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")


# --- Base Handler ---
class BaseHandler(tornado.web.RequestHandler):
    """A base handler to set common headers and handle CORS for development."""
    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "http://localhost:3000")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with, Content-Type")
        self.set_header('Access-Control-Allow-Methods', 'POST, GET, PUT, DELETE, OPTIONS')
        self.set_header("Content-Type", "application/json")

    def options(self, *args):
        self.set_status(204)
        self.finish()

# --- API Handler for Student Results ---
class ResultsHandler(BaseHandler):
    """Handles RESTful requests for student results."""

    def initialize(self, db_connection):
        self.db = db_connection

    def get(self, result_id=None):
        """Handles GET requests to fetch all results or a single result."""
        cursor = self.db.cursor()
        try:
            if result_id:
                self.set_status(501)
                self.write({"error": "Fetching a single result is not yet implemented."})
                return

            query = "SELECT id, student_name, roll_number, subject, marks, result FROM student_results"
            cursor.execute(query)
            
            rows = cursor.fetchall()
            columns = [desc[0] for desc in cursor.description]
            
            results = [dict(zip(columns, row)) for row in rows]
            
            self.write(json.dumps(results, default=json_serial))
            self.set_status(200)

        except Error as e:
            self.set_status(500)
            self.write({"error": f"Database error occurred: {e}"})
        finally:
            cursor.close()

    def post(self):
        self.set_status(501)
        self.write({"message": "POST not implemented yet."})

    def put(self, result_id):
        self.set_status(501)
        self.write({"message": "PUT not implemented yet."})

    def delete(self, result_id):
        self.set_status(501)
        self.write({"message": "DELETE not implemented yet."})


# --- Tornado Application Setup ---
def make_app(db_connection):
    return tornado.web.Application([
        (r"/api/results", ResultsHandler, dict(db_connection=db_connection)),
        (r"/api/results/([0-9]+)", ResultsHandler, dict(db_connection=db_connection)),
    ])

# --- Main Entry Point ---
if __name__ == "__main__":
    db_conn = create_db_connection()

    if db_conn is None:
        print("Could not connect to the database. Exiting.")
    else:
        app = make_app(db_conn)
        http_server = tornado.httpserver.HTTPServer(app)
        port = 8888
        http_server.listen(port)
        print(f"Server is running on http://localhost:{port}")
        print("Press Ctrl+C to stop the server")
        tornado.ioloop.IOLoop.current().start()
