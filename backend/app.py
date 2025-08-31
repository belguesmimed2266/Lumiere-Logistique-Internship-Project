from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import sqlite3

DATABASE = "database.db"

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row  # rows behave like dicts
    return conn

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes


# ------------------ DRIVERS ------------------
@app.route('/api/drivers', methods=['GET'])
def get_drivers():
    conn = get_db_connection()
    drivers = conn.execute("SELECT * FROM drivers").fetchall()
    conn.close()
    return jsonify([dict(row) for row in drivers])

@app.route('/api/drivers', methods=['POST'])
def create_driver():
    data = request.json
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """INSERT INTO drivers (fullName, email, phone, nationalId, licenseNumber, dateOfBirth, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (
            data['fullName'],
            data['email'],
            data['phone'],
            data['nationalId'],
            data['licenseNumber'],
            data['dateOfBirth'],
            datetime.now().strftime('%Y-%m-%d')
        )
    )
    conn.commit()
    driver_id = cur.lastrowid
    conn.close()
    return jsonify({"id": driver_id, **data}), 201

@app.route('/api/drivers/<driver_id>', methods=['PUT'])
def update_driver(driver_id):
    data = request.json
    conn = get_db_connection()
    conn.execute(
        """UPDATE drivers
           SET fullName=?, email=?, phone=?, nationalId=?, licenseNumber=?, dateOfBirth=?
           WHERE id=?""",
        (
            data['fullName'],
            data['email'],
            data['phone'],
            data['nationalId'],
            data['licenseNumber'],
            data['dateOfBirth'],
            driver_id
        )
    )
    conn.commit()
    conn.close()
    return jsonify({"id": driver_id, **data})

@app.route('/api/drivers/<driver_id>', methods=['DELETE'])
def delete_driver(driver_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM drivers WHERE id=?", (driver_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Driver deleted successfully'})


# ------------------ PHONES ------------------
@app.route('/api/phones', methods=['GET'])
def get_phones():
    conn = get_db_connection()
    phones = conn.execute("SELECT * FROM phones").fetchall()
    conn.close()
    return jsonify([dict(row) for row in phones])

@app.route('/api/phones', methods=['POST'])
def create_phone():
    data = request.json
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """INSERT INTO phones (brand, model, imei, purchaseDate, status)
           VALUES (?, ?, ?, ?, ?)""",
        (
            data['brand'],
            data['model'],
            data['imei'],
            data['purchaseDate'],
            data['status']
        )
    )
    conn.commit()
    phone_id = cur.lastrowid
    conn.close()
    return jsonify({"id": phone_id, **data}), 201

@app.route('/api/phones/<phone_id>', methods=['PUT'])
def update_phone(phone_id):
    data = request.json
    conn = get_db_connection()
    conn.execute(
        """UPDATE phones
           SET brand=?, model=?, imei=?, purchaseDate=?, status=?
           WHERE id=?""",
        (
            data['brand'],
            data['model'],
            data['imei'],
            data['purchaseDate'],
            data['status'],
            phone_id
        )
    )
    conn.commit()
    conn.close()
    return jsonify({"id": phone_id, **data})

@app.route('/api/phones/<phone_id>', methods=['DELETE'])
def delete_phone(phone_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM phones WHERE id=?", (phone_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Phone deleted successfully'})



# ------------------ ASSIGNMENTS ------------------
@app.route('/api/assignments', methods=['GET'])
def get_assignments():
    try:
        conn = get_db_connection()
        # Simple query without complex joins first to test
        assignments = conn.execute("SELECT * FROM assignments").fetchall()
        conn.close()
        
        # Convert to list of dictionaries
        assignments_list = [dict(row) for row in assignments]
        return jsonify(assignments_list)
        
    except Exception as e:
        print("ERROR in get_assignments:", str(e))
        return jsonify({'error': str(e)}), 500

@app.route('/api/assignments', methods=['POST'])
def create_assignment():
    try:
        data = request.json
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Simple insert without joins first
        cur.execute(
            """INSERT INTO assignments (phoneId, driverId, assignmentDate, status) 
               VALUES (?, ?, ?, ?)""",
            (
                data['phoneId'],
                data['driverId'],
                datetime.now().strftime('%Y-%m-%d'),
                "active"
            )
        )
        
        conn.commit()
        assignment_id = cur.lastrowid
        conn.close()
        
        return jsonify({
            'id': assignment_id,
            'phoneId': data['phoneId'],
            'driverId': data['driverId'],
            'status': 'active',
            'message': 'Assignment created successfully'
        }), 201
        
    except Exception as e:
        print("ERROR in create_assignment:", str(e))
        return jsonify({'error': str(e)}), 500

@app.route('/api/assignments/<assignment_id>/return', methods=['PUT'])
def return_assignment(assignment_id):
    try:
        conn = get_db_connection()
        
        # Simple update
        conn.execute(
            "UPDATE assignments SET status='returned', returnDate=? WHERE id=?",
            (datetime.now().strftime('%Y-%m-%d'), assignment_id)
        )
        
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Assignment returned successfully'})
        
    except Exception as e:
        print("ERROR in return_assignment:", str(e))
        return jsonify({'error': str(e)}), 500


# ------------------ REPAIR TICKETS ------------------
@app.route('/api/repairs', methods=['GET'])
def get_repair_tickets():
    conn = get_db_connection()
    tickets = conn.execute("""
        SELECT r.*, d.fullName as driverName, p.brand, p.model as phoneModel 
        FROM repairTickets r
        LEFT JOIN drivers d ON r.driverId = d.id
        LEFT JOIN phones p ON r.phoneId = p.id
    """).fetchall()
    conn.close()
    return jsonify([dict(row) for row in tickets])

@app.route('/api/repairs', methods=['POST'])
def create_repair_ticket():
    data = request.json
    conn = get_db_connection()
    cur = conn.cursor()
    
    # Get driver and phone details for the additional fields
    driver = conn.execute("SELECT fullName FROM drivers WHERE id = ?", (data['driverId'],)).fetchone()
    phone = conn.execute("SELECT brand, model FROM phones WHERE id = ?", (data['phoneId'],)).fetchone()
    
    cur.execute(
        """INSERT INTO repairTickets (phoneId, driverId, issue, reportDate, status, phoneModel, driverName)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (
            data['phoneId'],
            data['driverId'],
            data['issue'],
            datetime.now().strftime('%Y-%m-%d'),
            "pending",
            f"{phone['brand']} {phone['model']}" if phone else "Unknown",
            driver['fullName'] if driver else "Unknown"
        )
    )
    conn.commit()
    ticket_id = cur.lastrowid
    conn.close()
    return jsonify({"id": ticket_id, **data, "status": "pending"}), 201

# Add this to your repairs section in app.py
@app.route('/api/repairs/<ticket_id>', methods=['PUT'])
def update_repair_ticket(ticket_id):
    data = request.json
    conn = get_db_connection()
    
    try:
        # Update the repair ticket
        conn.execute(
            """UPDATE repairTickets SET status=?, adminNotes=?, phoneModel=?, driverName=?
               WHERE id=?""",
            (
                data['status'],
                data.get('adminNotes', ''),
                data.get('phoneModel', ''),
                data.get('driverName', ''),
                ticket_id
            )
        )
        
        # If status is completed or replaced, update phone status accordingly
        if data['status'] in ['completed', 'replaced']:
            # Get the phoneId from the repair ticket
            ticket = conn.execute(
                "SELECT phoneId FROM repairTickets WHERE id = ?", 
                (ticket_id,)
            ).fetchone()
            
            if ticket:
                new_status = 'available' if data['status'] == 'completed' else 'replaced'
                conn.execute(
                    "UPDATE phones SET status=? WHERE id=?",
                    (new_status, ticket['phoneId'])
                )
        
        conn.commit()
        conn.close()
        return jsonify({"id": ticket_id, "status": data['status'], "adminNotes": data.get('adminNotes', '')})
        
    except Exception as e:
        conn.rollback()
        conn.close()
        return jsonify({'error': str(e)}), 500

@app.route('/api/repairs/<ticket_id>', methods=['DELETE'])
def delete_repair_ticket(ticket_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM repairTickets WHERE id=?", (ticket_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Repair ticket deleted successfully'})


# ------------------ DASHBOARD ------------------
@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    conn = get_db_connection()
    total_drivers = conn.execute("SELECT COUNT(*) FROM drivers").fetchone()[0]
    total_phones = conn.execute("SELECT COUNT(*) FROM phones").fetchone()[0]
    assigned_phones = conn.execute("SELECT COUNT(*) FROM phones WHERE status='assigned'").fetchone()[0]
    available_phones = conn.execute("SELECT COUNT(*) FROM phones WHERE status='available'").fetchone()[0]
    phones_under_repair = conn.execute("SELECT COUNT(*) FROM phones WHERE status='under_repair'").fetchone()[0]
    active_repairs = conn.execute("SELECT COUNT(*) FROM repairTickets WHERE status IN ('pending','in_progress')").fetchone()[0]
    conn.close()

    return jsonify({
        'totalDrivers': total_drivers,
        'totalPhones': total_phones,
        'assignedPhones': assigned_phones,
        'availablePhones': available_phones,
        'phonesUnderRepair': phones_under_repair,
        'activeRepairs': active_repairs
    })


if __name__ == '__main__':
    app.run(debug=True, port=5000)