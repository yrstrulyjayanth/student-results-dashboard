import tornado.ioloop
import tornado.web
import tornado.httpserver
import json
import mysql.connector
from mysql.connector import Error
from datetime import datetime

# --- Database Configuration ---
DB_CONFIG = {
    'host': 'localhost',
    'database': 'student_dashboard',
    'user': 'root',
    'password': 'Jayanth1489' 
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
        cursor = self.db.cursor(dictionary=True) # Use dictionary cursor
        try:
            if result_id:
                query = "SELECT * FROM student_results WHERE id = %s"
                cursor.execute(query, (result_id,))
                result = cursor.fetchone()
                if result:
                    self.write(json.dumps(result, default=json_serial))
                else:
                    self.set_status(404)
                    self.write({"error": "Result not found"})
            else:
                query = "SELECT * FROM student_results"
                cursor.execute(query)
                results = cursor.fetchall()
                self.write(json.dumps(results, default=json_serial))
            self.set_status(200)
        except Error as e:
            self.set_status(500)
            self.write({"error": f"Database error occurred: {e}"})
        finally:
            cursor.close()

    def post(self):
        """Handles POST requests to add a new result."""
        try:
            data = json.loads(self.request.body)
            # Basic validation
            required_fields = ['student_name', 'roll_number', 'subject', 'marks']
            if not all(field in data for field in required_fields):
                self.set_status(400)
                self.write({"error": "Missing required fields"})
                return

            result_status = 'Pass' if int(data['marks']) >= 40 else 'Fail'
            
            query = """
                INSERT INTO student_results (student_name, roll_number, subject, marks, result) 
                VALUES (%s, %s, %s, %s, %s)
            """
            values = (data['student_name'], data['roll_number'], data['subject'], data['marks'], result_status)
            
            cursor = self.db.cursor()
            cursor.execute(query, values)
            self.db.commit() # Commit the transaction
            
            new_id = cursor.lastrowid
            cursor.close()
            
            self.set_status(201) # 201 Created
            self.write({"message": "Result added successfully", "id": new_id})

        except (json.JSONDecodeError, ValueError) as e:
            self.set_status(400)
            self.write({"error": "Invalid data format"})
        except Error as e:
            self.set_status(500)
            self.write({"error": f"Database error: {e}"})

    def put(self, result_id):
        """Handles PUT requests to update a result."""
        try:
            data = json.loads(self.request.body)
            result_status = 'Pass' if int(data.get('marks', 0)) >= 40 else 'Fail'
            
            query = """
                UPDATE student_results 
                SET student_name = %s, roll_number = %s, subject = %s, marks = %s, result = %s
                WHERE id = %s
            """
            values = (data['student_name'], data['roll_number'], data['subject'], data['marks'], result_status, result_id)

            cursor = self.db.cursor()
            cursor.execute(query, values)
            self.db.commit()
            
            # Check if any row was actually updated
            if cursor.rowcount == 0:
                self.set_status(404)
                self.write({"error": "Result not found or no new data to update"})
            else:
                self.set_status(200)
                self.write({"message": "Result updated successfully", "id": int(result_id)})
            cursor.close()

        except (json.JSONDecodeError, ValueError):
            self.set_status(400)
            self.write({"error": "Invalid data format"})
        except Error as e:
            self.set_status(500)
            self.write({"error": f"Database error: {e}"})

    def delete(self, result_id):
        """Handles DELETE requests to remove a result."""
        try:
            query = "DELETE FROM student_results WHERE id = %s"
            cursor = self.db.cursor()
            cursor.execute(query, (result_id,))
            self.db.commit()

            if cursor.rowcount == 0:
                self.set_status(404)
                self.write({"error": "Result not found"})
            else:
                self.set_status(200)
                self.write({"message": "Result deleted successfully", "id": int(result_id)})
            cursor.close()
        except Error as e:
            self.set_status(500)
            self.write({"error": f"Database error: {e}"})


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
